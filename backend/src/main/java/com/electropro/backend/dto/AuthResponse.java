package com.electropro.backend.dto;

public record AuthResponse(
        String token,
        Long userId,
        String fullName,
        String email,
        String phone,
        String role) {
}
