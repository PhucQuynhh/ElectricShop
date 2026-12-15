package com.electropro.backend.service;

import com.electropro.backend.dto.InventoryReceiptRequest;
import com.electropro.backend.dto.InventoryReceiptResponse;
import com.electropro.backend.entity.*;
import com.electropro.backend.exception.GlobalExceptionHandler.BadRequestException;
import com.electropro.backend.exception.GlobalExceptionHandler.NotFoundException;
import com.electropro.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryReceiptRepository receiptRepository;
    private final SupplierRepository supplierRepository;
    private final StockService stockService;
    private final CodeGenerator codeGenerator;

    @Transactional
    public InventoryReceiptResponse createReceipt(ReceiptType type, InventoryReceiptRequest req, User createdBy) {
        boolean isImport = type == ReceiptType.IMPORT;
        Supplier supplier = null;
        if (isImport) {
            if (req.supplierId() == null) {
                throw new BadRequestException("Phiếu nhập kho phải chọn nhà cung cấp");
            }
            supplier = supplierRepository.findById(req.supplierId())
                    .orElseThrow(() -> new NotFoundException("Không tìm thấy nhà cung cấp"));
        }
        InventoryReceipt receipt = InventoryReceipt.builder()
                .receiptCode(codeGenerator.nextReceiptCode(isImport ? "PNK" : "PXK"))
                .type(type)
                .supplier(supplier)
                .reason(req.reason())
                .note(req.note())
                .createdBy(createdBy)
                .build();

        Map<Long, Product> products = stockService.lockProducts(
                req.items().stream().map(InventoryReceiptRequest.ReceiptItemRequest::productId).toList());
        BigDecimal total = BigDecimal.ZERO;
        for (InventoryReceiptRequest.ReceiptItemRequest itemReq : req.items()) {
            Product product = products.get(itemReq.productId());
            receipt.addItem(product, itemReq.quantity(), itemReq.unitPrice());
            total = total.add(itemReq.unitPrice().multiply(BigDecimal.valueOf(itemReq.quantity())));
            stockService.adjust(product, isImport ? itemReq.quantity() : -itemReq.quantity(),
                    isImport ? MovementType.IMPORT : MovementType.EXPORT,
                    receipt.getReceiptCode(), createdBy, req.reason());
            if (isImport) {
                product.setCostPrice(itemReq.unitPrice());
            }
        }
        receipt.setTotalAmount(total);
        return toResponse(receiptRepository.save(receipt));
    }

    @Transactional(readOnly = true)
    public List<InventoryReceiptResponse> historyBySupplier(Long supplierId) {
        return receiptRepository.findBySupplierIdOrderByCreatedAtDesc(supplierId).stream()
                .map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<InventoryReceiptResponse> listByType(ReceiptType type) {
        return receiptRepository.findByTypeOrderByCreatedAtDescIdDesc(type).stream().map(this::toResponse).toList();
    }

    private InventoryReceiptResponse toResponse(InventoryReceipt r) {
        List<InventoryReceiptResponse.ReceiptItemResponse> items = r.getItems().stream()
                .map(i -> new InventoryReceiptResponse.ReceiptItemResponse(
                        i.getProduct().getId(), i.getProduct().getSku(), i.getProduct().getName(),
                        i.getQuantity(), i.getUnitPrice(),
                        i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity()))))
                .toList();
        return new InventoryReceiptResponse(r.getId(), r.getReceiptCode(), r.getType().name(),
                r.getSupplier() != null ? r.getSupplier().getId() : null,
                r.getSupplier() != null ? r.getSupplier().getName() : null,
                r.getReason(), r.getTotalAmount(), r.getNote(),
                r.getCreatedBy() != null ? r.getCreatedBy().getFullName() : null,
                r.getCreatedAt(), items);
    }
}
