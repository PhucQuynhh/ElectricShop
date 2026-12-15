package com.electropro.backend.repository;

import com.electropro.backend.entity.OrderItem;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    @Query("""
            SELECT i.product.id FROM OrderItem i
            WHERE i.order.orderStatus <> com.electropro.backend.entity.OrderStatus.CANCELLED
              AND i.product.isActive = true
            GROUP BY i.product.id ORDER BY SUM(i.quantity) DESC""")
    List<Long> findBestSellingProductIds(Pageable pageable);
}
