package com.electropro.backend.repository;

import com.electropro.backend.entity.ProductSpec;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductSpecRepository extends JpaRepository<ProductSpec, Long> {
    @Query("""
            SELECT s FROM ProductSpec s
            WHERE s.specKey IN :keys AND s.product.isActive = true
              AND (:categoryId IS NULL OR s.product.category.id = :categoryId)""")
    List<ProductSpec> findForFilters(@Param("keys") List<String> keys, @Param("categoryId") Long categoryId);
}
