package com.electropro.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record InventoryReceiptRequest(
        Long supplierId,
        @NotBlank @Size(max = 200) String reason,
        @Size(max = 1000) String note,
        @NotEmpty @Valid List<ReceiptItemRequest> items) {

    public record ReceiptItemRequest(
            @NotNull Long productId,
            @Min(1) int quantity,
            @NotNull @Min(0) BigDecimal unitPrice) {
    }
}
