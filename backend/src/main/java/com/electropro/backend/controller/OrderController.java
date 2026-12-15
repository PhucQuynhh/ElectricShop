package com.electropro.backend.controller;

import com.electropro.backend.dto.CancelOrderRequest;
import com.electropro.backend.dto.CreateOrderRequest;
import com.electropro.backend.dto.OrderResponse;
import com.electropro.backend.dto.PageResponse;
import com.electropro.backend.entity.User;
import com.electropro.backend.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse create(@AuthenticationPrincipal User user, @Valid @RequestBody CreateOrderRequest req) {
        return orderService.createOrder(user, req);
    }

    @GetMapping("/my")
    public PageResponse<OrderResponse> myOrders(@AuthenticationPrincipal User user,
                                                @RequestParam(defaultValue = "0") int page,
                                                @RequestParam(defaultValue = "10") int size) {
        return orderService.history(user, page, size);
    }

    @GetMapping("/{id}")
    public OrderResponse detail(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return orderService.detail(user, id);
    }

    @PostMapping("/{id}/cancel")
    public OrderResponse cancel(@AuthenticationPrincipal User user, @PathVariable Long id,
                                @Valid @RequestBody CancelOrderRequest req) {
        return orderService.cancelByCustomer(user, id, req);
    }
}
