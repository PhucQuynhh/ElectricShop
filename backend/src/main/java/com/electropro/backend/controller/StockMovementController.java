package com.electropro.backend.controller;

import com.electropro.backend.dto.PageResponse;
import com.electropro.backend.dto.StockMovementResponse;
import com.electropro.backend.entity.MovementType;
import com.electropro.backend.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/admin/inventory/movements")
@RequiredArgsConstructor
public class StockMovementController {

    private final DashboardService dashboardService;

    @GetMapping
    public PageResponse<StockMovementResponse> list(
            @RequestParam(required = false) Long productId,
            @RequestParam(required = false) String sku,
            @RequestParam(required = false) MovementType movementType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return dashboardService.movements(productId, sku, movementType, fromDate, toDate, page, size);
    }
}
