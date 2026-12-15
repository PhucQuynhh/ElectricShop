package com.electropro.backend.service;

import com.electropro.backend.entity.MovementType;
import com.electropro.backend.entity.Product;
import com.electropro.backend.entity.StockMovement;
import com.electropro.backend.entity.User;
import com.electropro.backend.exception.GlobalExceptionHandler.BadRequestException;
import com.electropro.backend.exception.GlobalExceptionHandler.NotFoundException;
import com.electropro.backend.repository.ProductRepository;
import com.electropro.backend.repository.StockMovementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.HashMap;
import java.util.Map;
import java.util.TreeSet;

@Service
@RequiredArgsConstructor
@Transactional(propagation = Propagation.MANDATORY)
public class StockService {

    private final ProductRepository productRepository;
    private final StockMovementRepository stockMovementRepository;

    /** Locks rows in id order so concurrent orders cannot deadlock or oversell. */
    public Map<Long, Product> lockProducts(Collection<Long> productIds) {
        Map<Long, Product> locked = new HashMap<>();
        for (Long id : new TreeSet<>(productIds)) {
            locked.put(id, productRepository.findByIdForUpdate(id)
                    .orElseThrow(() -> new NotFoundException("Sản phẩm không tồn tại: id=" + id)));
        }
        return locked;
    }

    public void adjust(Product product, int change, MovementType type, String reference, User by, String note) {
        int before = product.getStockQuantity();
        int after = before + change;
        if (after < 0) {
            throw new BadRequestException("Không đủ tồn kho cho sản phẩm " + product.getSku()
                    + " (còn " + before + ", cần " + -change + ")");
        }
        product.setStockQuantity(after);
        stockMovementRepository.save(StockMovement.builder()
                .product(product).movementType(type).quantityChange(change)
                .stockBefore(before).stockAfter(after)
                .referenceCode(reference).createdBy(by).note(note).build());
    }
}
