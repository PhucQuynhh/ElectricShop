package com.electropro.backend.dto;

public record AddressResponse(
        Long id,
        String label,
        String receiverName,
        String receiverPhone,
        String fullAddress,
        String note,
        boolean isDefault) {
}
