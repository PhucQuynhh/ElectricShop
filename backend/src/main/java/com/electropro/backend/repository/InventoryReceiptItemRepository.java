package com.electropro.backend.repository;

import com.electropro.backend.entity.InventoryReceiptItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InventoryReceiptItemRepository extends JpaRepository<InventoryReceiptItem, Long> {
}
