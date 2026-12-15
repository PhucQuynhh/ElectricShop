package com.electropro.backend.dto;

import java.math.BigDecimal;

public record ProductCardResponse(
        Long id,
        String sku,
        String name,
        String slug,
        String categoryName,
        String brandName,
        String unit,
        BigDecimal price,
        BigDecimal salePrice,
        BigDecimal effectivePrice,
        int stockQuantity,
        int warrantyMonths,
        String imageUrl,
        String shortDescription) {
}
