package com.electropro.backend.controller;

import com.electropro.backend.dto.QuoteRequestRequest;
import com.electropro.backend.service.PriceListService;
import com.electropro.backend.service.QuoteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.Map;

@RestController
@RequestMapping("/api/quotes")
@RequiredArgsConstructor
public class QuoteController {

    private final QuoteService quoteService;
    private final PriceListService priceListService;

    @PostMapping
    public ResponseEntity<?> submit(@Valid @RequestBody QuoteRequestRequest req) {
        quoteService.submit(req);
        return ResponseEntity.ok(Map.of("message", "Đã gửi yêu cầu báo giá. Chúng tôi sẽ liên hệ sớm nhất."));
    }

    @GetMapping("/price-list")
    public ResponseEntity<byte[]> priceList() {
        byte[] csv = priceListService.exportCsv();
        return ResponseEntity.ok()
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"bang-gia-electropro.csv\"")
                .body(csv);
    }
}
