package com.electropro.backend.repository;

import com.electropro.backend.entity.InventoryReceipt;
import com.electropro.backend.entity.ReceiptType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface InventoryReceiptRepository extends JpaRepository<InventoryReceipt, Long> {
    List<InventoryReceipt> findBySupplierIdOrderByCreatedAtDesc(Long supplierId);

    List<InventoryReceipt> findByTypeOrderByCreatedAtDescIdDesc(ReceiptType type);

    boolean existsBySupplierId(Long supplierId);

    @Query("SELECT r.receiptCode FROM InventoryReceipt r WHERE r.receiptCode LIKE CONCAT(:prefix, '%')")
    List<String> findCodes(@Param("prefix") String prefix);
}
