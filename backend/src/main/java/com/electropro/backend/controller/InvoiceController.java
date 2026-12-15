package com.electropro.backend.controller;

import com.electropro.backend.dto.InvoiceResponse;
import com.electropro.backend.entity.User;
import com.electropro.backend.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping("/{orderId}")
    public InvoiceResponse byOrder(@AuthenticationPrincipal User user, @PathVariable Long orderId) {
        return invoiceService.byOrder(user, orderId);
    }
}
