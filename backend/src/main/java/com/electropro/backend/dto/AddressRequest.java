package com.electropro.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AddressRequest(
        @NotBlank @Size(max = 100) String label,
        @NotBlank @Size(max = 150) String receiverName,
        @NotBlank @Pattern(regexp = "^0\\d{9,10}$", message = "Số điện thoại không hợp lệ") String receiverPhone,
        @NotBlank @Size(max = 300) String fullAddress,
        @Size(max = 300) String note,
        Boolean isDefault) {
}
