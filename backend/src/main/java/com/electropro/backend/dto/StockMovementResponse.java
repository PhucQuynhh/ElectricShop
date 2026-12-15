package com.electropro.backend.dto;

import java.time.LocalDateTime;

public record StockMovementResponse(
        Long id,
        Long productId,
        String sku,
        String productName,
        String movementType,
        int quantityChange,
        int stockBefore,
        int stockAfter,
        String referenceCode,
        String createdByName,
        String note,
        LocalDateTime createdAt) {
}
