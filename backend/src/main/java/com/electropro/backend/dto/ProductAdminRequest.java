package com.electropro.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

public record ProductAdminRequest(
        @NotBlank @Size(max = 50) String sku,
        @NotBlank @Size(max = 200) String name,
        @NotNull Long categoryId,
        @NotNull Long brandId,
        @NotBlank @Pattern(regexp = "Cái|Bộ|Cuộn|Mét|Hộp", message = "Đơn vị tính không hợp lệ") String unit,
        @NotNull @Min(0) BigDecimal costPrice,
        @NotNull @Min(0) BigDecimal price,
        @Min(0) BigDecimal salePrice,
        @Min(0) int minStockThreshold,
        @Min(0) int warrantyMonths,
        @Size(max = 300) String imageUrl,
        @Size(max = 500) String shortDescription,
        String description,
        boolean active,
        @NotNull @Valid List<SpecRequest> specs) {

    public record SpecRequest(@NotBlank @Size(max = 100) String key, @NotBlank @Size(max = 200) String value) {
    }
}
