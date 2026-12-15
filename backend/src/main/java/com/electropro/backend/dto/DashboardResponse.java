package com.electropro.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
        BigDecimal revenue,
        long orderCount,
        long pendingOrderCount,
        BigDecimal inventoryValue,
        long newQuoteCount,
        long draftInvoiceCount,
        List<LowStockProduct> lowStockProducts) {

    public record LowStockProduct(Long id, String sku, String name, String unit, int stockQuantity, int minStockThreshold) {
    }
}
