package com.electropro.backend.controller;

import com.electropro.backend.dto.InventoryReceiptResponse;
import com.electropro.backend.entity.Supplier;
import com.electropro.backend.exception.GlobalExceptionHandler.BadRequestException;
import com.electropro.backend.exception.GlobalExceptionHandler.NotFoundException;
import com.electropro.backend.repository.InventoryReceiptRepository;
import com.electropro.backend.repository.SupplierRepository;
import com.electropro.backend.service.InventoryService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/suppliers")
@RequiredArgsConstructor
public class AdminSupplierController {

    private final SupplierRepository supplierRepository;
    private final InventoryService inventoryService;
    private final InventoryReceiptRepository receiptRepository;

    public record SupplierRequest(
            @NotBlank @Size(max = 30) String code,
            @NotBlank @Size(max = 200) String name,
            @Size(max = 150) String contactPerson,
            @Size(max = 20) String phone,
            @Size(max = 150) String email,
            @Size(max = 300) String address,
            @Size(max = 20) String taxCode,
            @Size(max = 300) String note,
            Boolean active) {
    }

    @GetMapping
    public List<Supplier> list() {
        return supplierRepository.findAll();
    }

    @GetMapping("/{id}")
    public Supplier detail(@PathVariable Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy nhà cung cấp"));
    }

    @PostMapping
    public Supplier create(@Valid @RequestBody SupplierRequest req) {
        if (supplierRepository.existsByCode(req.code())) {
            throw new BadRequestException("Mã NCC đã tồn tại");
        }
        Supplier supplier = Supplier.builder()
                .code(req.code())
                .name(req.name())
                .contactPerson(req.contactPerson())
                .phone(req.phone())
                .email(req.email())
                .address(req.address())
                .taxCode(req.taxCode())
                .note(req.note())
                .isActive(!Boolean.FALSE.equals(req.active()))
                .build();
        return supplierRepository.save(supplier);
    }

    @PutMapping("/{id}")
    public Supplier update(@PathVariable Long id, @Valid @RequestBody SupplierRequest req) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy nhà cung cấp"));
        if (!supplier.getCode().equalsIgnoreCase(req.code()) && supplierRepository.existsByCode(req.code())) {
            throw new BadRequestException("Mã NCC đã tồn tại");
        }
        supplier.setCode(req.code());
        supplier.setName(req.name());
        supplier.setContactPerson(req.contactPerson());
        supplier.setPhone(req.phone());
        supplier.setEmail(req.email());
        supplier.setAddress(req.address());
        supplier.setTaxCode(req.taxCode());
        supplier.setNote(req.note());
        if (req.active() != null) supplier.setActive(req.active());
        return supplierRepository.save(supplier);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!supplierRepository.existsById(id)) {
            throw new NotFoundException("Không tìm thấy nhà cung cấp");
        }
        if (receiptRepository.existsBySupplierId(id)) {
            throw new BadRequestException("Nhà cung cấp đã có phiếu nhập, hãy chuyển sang ngừng hợp tác thay vì xóa");
        }
        supplierRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa nhà cung cấp"));
    }

    @GetMapping("/{id}/receipts")
    public List<InventoryReceiptResponse> history(@PathVariable Long id) {
        if (!supplierRepository.existsById(id)) {
            throw new NotFoundException("Không tìm thấy nhà cung cấp");
        }
        return inventoryService.historyBySupplier(id);
    }
}
