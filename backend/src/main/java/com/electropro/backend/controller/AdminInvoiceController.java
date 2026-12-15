package com.electropro.backend.controller;

import com.electropro.backend.dto.InvoiceResponse;
import com.electropro.backend.dto.InvoiceUpdateRequest;
import com.electropro.backend.entity.InvoiceStatus;
import com.electropro.backend.entity.InvoiceType;
import com.electropro.backend.entity.User;
import com.electropro.backend.service.InvoiceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin/invoices")
@RequiredArgsConstructor
public class AdminInvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping
    public List<InvoiceResponse> list(
            @RequestParam(required = false) InvoiceStatus status,
            @RequestParam(required = false) InvoiceType type,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {
        return invoiceService.list(status, type, keyword, fromDate, toDate);
    }

    @GetMapping("/{id}")
    public InvoiceResponse detail(@PathVariable Long id) {
        return invoiceService.detail(id);
    }

    @PutMapping("/{id}")
    public InvoiceResponse updateDraft(@PathVariable Long id, @Valid @RequestBody InvoiceUpdateRequest req) {
        return invoiceService.updateDraft(id, req);
    }

    @PatchMapping("/{id}/issue")
    public InvoiceResponse issue(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return invoiceService.issue(id, user);
    }

    @PatchMapping("/{id}/cancel")
    public InvoiceResponse cancel(@PathVariable Long id) {
        return invoiceService.cancel(id);
    }
}
