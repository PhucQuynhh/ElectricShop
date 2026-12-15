package com.electropro.backend.dto;

import java.time.LocalDate;
import java.util.List;

public record WarrantyResponse(String orderCode, String maskedPhone, LocalDate orderDate, List<WarrantyItem> items) {

    public record WarrantyItem(String sku, String productName, int quantity,
                               LocalDate warrantyExpireDate, boolean stillUnderWarranty) {
    }
}
