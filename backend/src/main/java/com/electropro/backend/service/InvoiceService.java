package com.electropro.backend.service;

import com.electropro.backend.dto.InvoiceResponse;
import com.electropro.backend.dto.InvoiceUpdateRequest;
import com.electropro.backend.entity.*;
import com.electropro.backend.exception.GlobalExceptionHandler.BadRequestException;
import com.electropro.backend.exception.GlobalExceptionHandler.NotFoundException;
import com.electropro.backend.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;

    @Transactional(readOnly = true)
    public List<InvoiceResponse> list(InvoiceStatus status, InvoiceType type, String keyword,
                                      LocalDate fromDate, LocalDate toDate) {
        Specification<Invoice> spec = (root, q, cb) -> cb.conjunction();
        if (status != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("status"), status));
        }
        if (type != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("invoiceType"), type));
        }
        if (keyword != null && !keyword.isBlank()) {
            String kw = "%" + keyword.trim().toLowerCase() + "%";
            spec = spec.and((root, q, cb) -> cb.or(
                    cb.like(cb.lower(root.get("invoiceNumber")), kw), cb.like(root.get("taxCode"), kw)));
        }
        if (fromDate != null) {
            spec = spec.and((root, q, cb) -> cb.greaterThanOrEqualTo(root.get("createdAt"), fromDate.atStartOfDay()));
        }
        if (toDate != null) {
            spec = spec.and((root, q, cb) -> cb.lessThan(root.get("createdAt"), toDate.plusDays(1).atStartOfDay()));
        }
        return invoiceRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt", "id"))
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public InvoiceResponse updateDraft(Long id, InvoiceUpdateRequest req) {
        Invoice invoice = find(id);
        requireDraft(invoice);
        boolean company = req.taxCode() != null && !req.taxCode().isBlank();
        if (company) {
            validateTaxCode(req.taxCode());
            if (req.companyName() == null || req.companyName().isBlank()) {
                throw new BadRequestException("Vui lòng nhập tên công ty");
            }
        }
        int rate = req.vatRate();
        if (rate != 0 && rate != 8 && rate != 10) {
            throw new BadRequestException("Thuế suất VAT chỉ nhận 0, 8 hoặc 10");
        }
        Order order = invoice.getOrder();
        if (rate != invoice.getVatRate()) {
            if (order.getPaymentStatus() == PaymentStatus.PAID) {
                throw new BadRequestException("Đơn đã thanh toán, không thể đổi thuế suất vì sẽ lệch số tiền đã thu");
            }
            BigDecimal vat = VatCalculator.vatAmount(invoice.getSubtotalAmount(), rate);
            BigDecimal total = invoice.getSubtotalAmount().add(vat);
            invoice.setVatRate(rate);
            invoice.setVatAmount(vat);
            invoice.setTotalAmount(total);
            order.setVatRate(rate);
            order.setVatAmount(vat);
            order.setTotalAmount(total);
        }
        invoice.setInvoiceType(company ? InvoiceType.VAT_COMPANY : InvoiceType.RETAIL);
        order.setRequireVatInvoice(company);
        invoice.setBuyerName(req.buyerName().trim());
        invoice.setCompanyName(company ? req.companyName().trim() : null);
        invoice.setTaxCode(company ? req.taxCode().trim() : null);
        invoice.setCompanyAddress(company ? req.companyAddress() : null);
        invoice.setBuyerEmail(req.buyerEmail());
        return toResponse(invoice);
    }

    @Transactional
    public InvoiceResponse issue(Long id, User by) {
        Invoice invoice = find(id);
        requireDraft(invoice);
        invoice.setStatus(InvoiceStatus.ISSUED);
        invoice.setIssuedAt(LocalDateTime.now());
        invoice.setCreatedBy(by);
        return toResponse(invoice);
    }

    @Transactional
    public InvoiceResponse cancel(Long id) {
        Invoice invoice = find(id);
        if (invoice.getStatus() == InvoiceStatus.CANCELLED) {
            throw new BadRequestException("Hóa đơn đã bị hủy trước đó");
        }
        invoice.setStatus(InvoiceStatus.CANCELLED);
        return toResponse(invoice);
    }

    @Transactional(readOnly = true)
    public InvoiceResponse detail(Long id) {
        return toResponse(find(id));
    }

    @Transactional(readOnly = true)
    public InvoiceResponse byOrder(User user, Long orderId) {
        boolean admin = user.getRole() == Role.ADMIN;
        return invoiceRepository.findByOrderId(orderId)
                .filter(i -> admin || (OrderService.isOwner(i.getOrder(), user) && i.getStatus() == InvoiceStatus.ISSUED))
                .map(this::toResponse)
                .orElseThrow(() -> new NotFoundException("Đơn hàng chưa có hóa đơn được phát hành"));
    }

    static void validateTaxCode(String taxCode) {
        if (!taxCode.trim().matches("\\d{10}(-\\d{3})?|\\d{12}")) {
            throw new BadRequestException("Mã số thuế không hợp lệ (10 số, 10 số-3 số, hoặc 12 số)");
        }
    }

    private Invoice find(Long id) {
        return invoiceRepository.findById(id).orElseThrow(() -> new NotFoundException("Không tìm thấy hóa đơn"));
    }

    private static void requireDraft(Invoice invoice) {
        if (invoice.getStatus() != InvoiceStatus.DRAFT) {
            throw new BadRequestException("Chỉ thao tác được khi hóa đơn còn ở trạng thái nháp");
        }
    }

    private InvoiceResponse toResponse(Invoice inv) {
        List<InvoiceResponse.InvoiceLine> lines = inv.getOrder().getItems().stream()
                .map(i -> new InvoiceResponse.InvoiceLine(
                        i.getProduct().getSku(), i.getProduct().getName(), i.getProduct().getUnit(),
                        i.getQuantity(), i.getUnitPrice(),
                        i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity()))))
                .toList();
        return new InvoiceResponse(inv.getId(), inv.getInvoiceNumber(), inv.getOrder().getId(),
                inv.getOrder().getOrderCode(), inv.getInvoiceType().name(), inv.getBuyerName(),
                inv.getCompanyName(), inv.getTaxCode(), inv.getCompanyAddress(), inv.getBuyerEmail(),
                inv.getSubtotalAmount(), inv.getVatRate(), inv.getVatAmount(), inv.getTotalAmount(),
                inv.getStatus().name(), inv.getIssuedAt(),
                inv.getCreatedBy() != null ? inv.getCreatedBy().getFullName() : null,
                inv.getCreatedAt(), lines);
    }
}
