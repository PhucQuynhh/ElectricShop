package com.electropro.backend.dto;

import jakarta.validation.constraints.*;

public record QuoteRequestRequest(
        @NotBlank @Size(max = 150) String customerName,
        @Size(max = 200) String companyName,
        @NotBlank @Pattern(regexp = "^0\\d{9,10}$", message = "Số điện thoại không hợp lệ") String phone,
        @Email String email,
        @Size(max = 100) String projectType,
        @Size(max = 3000) String note) {
}
