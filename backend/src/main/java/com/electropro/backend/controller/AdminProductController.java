package com.electropro.backend.controller;

import com.electropro.backend.dto.PageResponse;
import com.electropro.backend.dto.ProductAdminRequest;
import com.electropro.backend.dto.ProductAdminResponse;
import com.electropro.backend.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
public class AdminProductController {

    private final ProductService productService;

    @GetMapping
    public PageResponse<ProductAdminResponse> list(@RequestParam(required = false) String keyword,
                                                   @RequestParam(defaultValue = "0") int page,
                                                   @RequestParam(defaultValue = "20") int size) {
        return productService.adminList(keyword, page, size);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductAdminResponse create(@Valid @RequestBody ProductAdminRequest req) {
        return productService.save(null, req);
    }

    @PutMapping("/{id}")
    public ProductAdminResponse update(@PathVariable Long id, @Valid @RequestBody ProductAdminRequest req) {
        return productService.save(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivate(@PathVariable Long id) {
        productService.deactivate(id);
    }
}
