package com.electropro.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        String orderCode,
        String customerName,
        String customerPhone,
        String shippingAddress,
        BigDecimal subtotalAmount,
        int vatRate,
        BigDecimal vatAmount,
        BigDecimal totalAmount,
        boolean requireVatInvoice,
        String paymentMethod,
        String paymentStatus,
        String orderStatus,
        String cancelReason,
        String note,
        LocalDateTime createdAt,
        List<OrderItemResponse> items,
        InvoiceBrief invoice) {

    public record OrderItemResponse(
            Long id,
            Long productId,
            String sku,
            String productName,
            String unit,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal lineAmount,
            LocalDate warrantyExpireDate) {
    }

    public record InvoiceBrief(Long invoiceId, String invoiceNumber, String invoiceType, String status) {
    }
}
