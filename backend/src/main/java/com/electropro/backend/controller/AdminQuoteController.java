package com.electropro.backend.controller;

import com.electropro.backend.entity.QuoteRequest;
import com.electropro.backend.entity.QuoteStatus;
import com.electropro.backend.service.QuoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/quotes")
@RequiredArgsConstructor
public class AdminQuoteController {

    private final QuoteService quoteService;

    @GetMapping
    public List<QuoteRequest> list(@RequestParam(required = false) QuoteStatus status) {
        return quoteService.list(status);
    }

    @PatchMapping("/{id}/status")
    public QuoteRequest updateStatus(@PathVariable Long id, @RequestParam QuoteStatus status) {
        return quoteService.updateStatus(id, status);
    }
}
