package com.electropro.backend.controller;

import com.electropro.backend.dto.AddressRequest;
import com.electropro.backend.dto.AddressResponse;
import com.electropro.backend.entity.User;
import com.electropro.backend.service.AddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/user/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;

    @GetMapping
    public List<AddressResponse> list(@AuthenticationPrincipal User user) {
        return addressService.list(user);
    }

    @PostMapping
    public AddressResponse create(@AuthenticationPrincipal User user, @Valid @RequestBody AddressRequest req) {
        return addressService.create(user, req);
    }

    @PutMapping("/{id}")
    public AddressResponse update(@AuthenticationPrincipal User user, @PathVariable Long id,
                                  @Valid @RequestBody AddressRequest req) {
        return addressService.update(user, id, req);
    }

    @PatchMapping("/{id}/default")
    public ResponseEntity<?> setDefault(@AuthenticationPrincipal User user, @PathVariable Long id) {
        addressService.setDefault(user, id);
        return ResponseEntity.ok(Map.of("message", "Đã đặt địa chỉ mặc định"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        addressService.delete(user, id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa địa chỉ"));
    }
}
