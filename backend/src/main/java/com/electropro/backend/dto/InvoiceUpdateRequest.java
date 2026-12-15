package com.electropro.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record InvoiceUpdateRequest(
        @NotBlank @Size(max = 150) String buyerName,
        @Size(max = 200) String companyName,
        @Size(max = 20) String taxCode,
        @Size(max = 300) String companyAddress,
        @Email @Size(max = 150) String buyerEmail,
        @NotNull Integer vatRate) {
}
