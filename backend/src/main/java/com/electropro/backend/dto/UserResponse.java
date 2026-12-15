package com.electropro.backend.dto;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        String role) {
}
