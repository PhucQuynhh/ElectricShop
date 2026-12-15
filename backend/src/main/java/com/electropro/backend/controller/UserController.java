package com.electropro.backend.controller;

import com.electropro.backend.dto.ProfileRequest;
import com.electropro.backend.dto.UserResponse;
import com.electropro.backend.entity.User;
import com.electropro.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user/profile")
@RequiredArgsConstructor
public class UserController {

    private final AuthService authService;

    @PutMapping
    public UserResponse update(@AuthenticationPrincipal User user, @Valid @RequestBody ProfileRequest req) {
        return authService.updateProfile(user, req);
    }
}
