package com.electropro.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record InvoiceResponse(
        Long id,
        String invoiceNumber,
        Long orderId,
        String orderCode,
        String invoiceType,
        String buyerName,
        String companyName,
        String taxCode,
        String companyAddress,
        String buyerEmail,
        BigDecimal subtotalAmount,
        int vatRate,
        BigDecimal vatAmount,
        BigDecimal totalAmount,
        String status,
        LocalDateTime issuedAt,
        String createdByName,
        LocalDateTime createdAt,
        List<InvoiceLine> lines) {

    public record InvoiceLine(
            String sku,
            String productName,
            String unit,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal lineAmount) {
    }
}
