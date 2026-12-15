package com.electropro.backend.controller;

import com.electropro.backend.dto.PageResponse;
import com.electropro.backend.dto.ProductCardResponse;
import com.electropro.backend.dto.ProductDetailResponse;
import com.electropro.backend.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    // "spec" is read from the raw map because List<String> binding splits a single value on commas
    @GetMapping
    public PageResponse<ProductCardResponse> list(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long brandId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam MultiValueMap<String, String> params,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return productService.search(categoryId, brandId, keyword, minPrice, maxPrice,
                params.getOrDefault("spec", List.of()), sort, page, size);
    }

    @GetMapping("/best-sellers")
    public List<ProductCardResponse> bestSellers(@RequestParam(defaultValue = "8") int limit) {
        return productService.bestSellers(Math.min(limit, 50));
    }

    @GetMapping("/spec-filters")
    public Map<String, List<String>> specFilters(@RequestParam(required = false) Long categoryId) {
        return productService.specFilters(categoryId);
    }

    @GetMapping("/slug/{slug}")
    public ProductDetailResponse detailBySlug(@PathVariable String slug) {
        return productService.detailBySlug(slug);
    }
}
