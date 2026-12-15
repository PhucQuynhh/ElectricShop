package com.electropro.backend.dto;

import com.electropro.backend.entity.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

public record CreateOrderRequest(
        @Size(max = 150) String customerName,
        @Pattern(regexp = "^0\\d{9,10}$", message = "Số điện thoại không hợp lệ") String customerPhone,
        @Size(max = 300) String shippingAddress,
        Long addressId,
        int vatRate,
        boolean requireVatInvoice,
        @Size(max = 200) String companyName,
        @Size(max = 20) String taxCode,
        @Size(max = 300) String companyAddress,
        @Email(message = "Email nhận hóa đơn không hợp lệ") @Size(max = 150) String buyerEmail,
        @NotNull PaymentMethod paymentMethod,
        @Size(max = 300) String note,
        @NotEmpty @Valid List<OrderItemRequest> items,
        boolean saveAddress,
        @Size(max = 100) String addressLabel) {

    public record OrderItemRequest(@NotNull Long productId, @Min(1) @Max(100000) int quantity) {
    }
}
