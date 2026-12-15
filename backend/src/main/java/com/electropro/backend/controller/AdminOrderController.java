package com.electropro.backend.controller;

import com.electropro.backend.dto.CancelOrderRequest;
import com.electropro.backend.dto.DashboardResponse;
import com.electropro.backend.dto.OrderResponse;
import com.electropro.backend.dto.PageResponse;
import com.electropro.backend.entity.OrderStatus;
import com.electropro.backend.entity.PaymentStatus;
import com.electropro.backend.entity.User;
import com.electropro.backend.service.DashboardService;
import com.electropro.backend.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminOrderController {

    private final OrderService orderService;
    private final DashboardService dashboardService;

    @GetMapping("/dashboard")
    public DashboardResponse dashboard() {
        return dashboardService.stats();
    }

    @GetMapping("/orders")
    public PageResponse<OrderResponse> list(@RequestParam(required = false) OrderStatus status,
                                            @RequestParam(required = false) String keyword,
                                            @RequestParam(defaultValue = "0") int page,
                                            @RequestParam(defaultValue = "20") int size) {
        return orderService.adminList(status, keyword, page, size);
    }

    @PatchMapping("/orders/{id}/status")
    public OrderResponse updateStatus(@PathVariable Long id,
                                      @RequestParam(required = false) OrderStatus orderStatus,
                                      @RequestParam(required = false) PaymentStatus paymentStatus) {
        return orderService.updateStatusByAdmin(id, orderStatus, paymentStatus);
    }

    @PostMapping("/orders/{id}/cancel")
    public OrderResponse cancel(@AuthenticationPrincipal User user, @PathVariable Long id,
                                @Valid @RequestBody CancelOrderRequest req) {
        return orderService.cancelByAdmin(user, id, req);
    }
}
