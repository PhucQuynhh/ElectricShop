package com.electropro.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ResetPasswordRequest(
        @NotBlank String identifier,
        @NotBlank @Pattern(regexp = "^\\d{6}$", message = "OTP phải là 6 chữ số") String otp,
        @NotBlank @Size(min = 6, max = 50) String newPassword) {
}
