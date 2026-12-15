package com.electropro.backend.dto;

import java.math.BigDecimal;

public record ProductAdminResponse(ProductDetailResponse product, BigDecimal costPrice, int minStockThreshold, boolean active) {
}
