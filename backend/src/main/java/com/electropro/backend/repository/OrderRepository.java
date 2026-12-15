package com.electropro.backend.repository;

import com.electropro.backend.entity.Order;
import com.electropro.backend.entity.OrderStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long>, JpaSpecificationExecutor<Order> {
    Page<Order> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    Optional<Order> findByOrderCodeIgnoreCase(String orderCode);

    List<Order> findByCustomerPhoneOrderByCreatedAtDesc(String customerPhone);

    long countByOrderStatus(OrderStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM Order o WHERE o.id = :id")
    Optional<Order> findByIdForUpdate(@Param("id") Long id);

    @Query("SELECT o.orderCode FROM Order o WHERE o.orderCode LIKE CONCAT(:prefix, '%')")
    List<String> findCodes(@Param("prefix") String prefix);

    @Query("SELECT COALESCE(SUM(o.subtotalAmount), 0) FROM Order o WHERE o.orderStatus = :status")
    BigDecimal sumSubtotal(@Param("status") OrderStatus status);
}
