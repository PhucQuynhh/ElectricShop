package com.electropro.backend.controller;

import com.electropro.backend.dto.WarrantyResponse;
import com.electropro.backend.service.WarrantyService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/warranty")
@RequiredArgsConstructor
public class WarrantyController {

    private final WarrantyService warrantyService;

    @GetMapping
    public List<WarrantyResponse> lookup(@RequestParam String q) {
        return warrantyService.lookup(q);
    }
}
