package com.electropro.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record InventoryReceiptResponse(
        Long id,
        String receiptCode,
        String type,
        Long supplierId,
        String supplierName,
        String reason,
        BigDecimal totalAmount,
        String note,
        String createdByName,
        LocalDateTime createdAt,
        List<ReceiptItemResponse> items) {

    public record ReceiptItemResponse(
            Long productId,
            String sku,
            String productName,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal lineAmount) {
    }
}
