package com.electropro.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record ProductDetailResponse(
        Long id,
        String sku,
        String name,
        String slug,
        Long categoryId,
        String categoryName,
        Long brandId,
        String brandName,
        String unit,
        BigDecimal price,
        BigDecimal salePrice,
        BigDecimal effectivePrice,
        int stockQuantity,
        int warrantyMonths,
        String imageUrl,
        String shortDescription,
        String description,
        List<SpecResponse> specs) {

    public record SpecResponse(String key, String value) {
    }
}
