package com.electropro.backend.controller;

import com.electropro.backend.entity.Category;
import com.electropro.backend.entity.Brand;
import com.electropro.backend.repository.BrandRepository;
import com.electropro.backend.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;

    @GetMapping("/categories")
    public List<Category> categories() {
        return categoryRepository.findAll();
    }

    @GetMapping("/brands")
    public List<Brand> brands() {
        return brandRepository.findAll();
    }
}
