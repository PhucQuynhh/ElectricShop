package com.electropro.backend.controller;

import com.electropro.backend.dto.InventoryReceiptRequest;
import com.electropro.backend.dto.InventoryReceiptResponse;
import com.electropro.backend.entity.ReceiptType;
import com.electropro.backend.entity.User;
import com.electropro.backend.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/inventory")
@RequiredArgsConstructor
public class AdminInventoryController {

    private final InventoryService inventoryService;

    @PostMapping("/import")
    @ResponseStatus(HttpStatus.CREATED)
    public InventoryReceiptResponse importStock(@AuthenticationPrincipal User user,
                                                @Valid @RequestBody InventoryReceiptRequest req) {
        return inventoryService.createReceipt(ReceiptType.IMPORT, req, user);
    }

    @PostMapping("/export")
    @ResponseStatus(HttpStatus.CREATED)
    public InventoryReceiptResponse exportStock(@AuthenticationPrincipal User user,
                                                @Valid @RequestBody InventoryReceiptRequest req) {
        return inventoryService.createReceipt(ReceiptType.EXPORT, req, user);
    }

    @GetMapping("/import")
    public List<InventoryReceiptResponse> listImports() {
        return inventoryService.listByType(ReceiptType.IMPORT);
    }

    @GetMapping("/export")
    public List<InventoryReceiptResponse> listExports() {
        return inventoryService.listByType(ReceiptType.EXPORT);
    }
}
