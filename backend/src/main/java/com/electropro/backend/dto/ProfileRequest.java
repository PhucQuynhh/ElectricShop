package com.electropro.backend.dto;

import jakarta.validation.constraints.*;

public record ProfileRequest(
        @NotBlank @Size(max = 150) String fullName,
        @Email(message = "Email không hợp lệ") @Size(max = 150) String email,
        @Pattern(regexp = "^$|^0\\d{9,10}$", message = "Số điện thoại không hợp lệ") String phone) {
}
