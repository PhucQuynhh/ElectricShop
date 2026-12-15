package com.electropro.backend.service;

import com.electropro.backend.dto.PageResponse;
import com.electropro.backend.dto.DashboardResponse;
import com.electropro.backend.dto.StockMovementResponse;
import com.electropro.backend.entity.*;
import com.electropro.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final InvoiceRepository invoiceRepository;
    private final QuoteRequestRepository quoteRequestRepository;
    private final StockMovementRepository stockMovementRepository;

    @Transactional(readOnly = true)
    public DashboardResponse stats() {
        List<DashboardResponse.LowStockProduct> lowStock = productRepository.findLowStock().stream()
                .map(p -> new DashboardResponse.LowStockProduct(p.getId(), p.getSku(), p.getName(), p.getUnit(),
                        p.getStockQuantity(), p.getMinStockThreshold()))
                .toList();
        return new DashboardResponse(
                orderRepository.sumSubtotal(OrderStatus.COMPLETED),
                orderRepository.count(),
                orderRepository.countByOrderStatus(OrderStatus.PENDING),
                productRepository.sumInventoryValue(),
                quoteRequestRepository.countByStatus(QuoteStatus.NEW),
                invoiceRepository.countByStatus(InvoiceStatus.DRAFT),
                lowStock);
    }

    @Transactional(readOnly = true)
    public PageResponse<StockMovementResponse> movements(Long productId, String sku, MovementType movementType,
                                                         LocalDate fromDate, LocalDate toDate, int page, int size) {
        Specification<StockMovement> spec = (root, query, cb) -> cb.conjunction();
        if (productId != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("product").get("id"), productId));
        }
        if (sku != null && !sku.isBlank()) {
            String kw = "%" + sku.trim().toLowerCase() + "%";
            spec = spec.and((root, q, cb) -> cb.or(
                    cb.like(cb.lower(root.get("product").get("sku")), kw),
                    cb.like(cb.lower(root.get("product").get("name")), kw)));
        }
        if (movementType != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("movementType"), movementType));
        }
        if (fromDate != null) {
            spec = spec.and((root, q, cb) -> cb.greaterThanOrEqualTo(root.get("createdAt"), fromDate.atStartOfDay()));
        }
        if (toDate != null) {
            spec = spec.and((root, q, cb) -> cb.lessThan(root.get("createdAt"), toDate.plusDays(1).atStartOfDay()));
        }
        Pageable pageable = PageRequest.of(page, Math.min(size, 100), Sort.by(Sort.Direction.DESC, "createdAt", "id"));
        Page<StockMovement> result = stockMovementRepository.findAll(spec, pageable);
        Page<StockMovementResponse> mapped = result.map(this::toResponse);
        return new PageResponse<>(mapped.getContent(), mapped.getNumber(), mapped.getSize(),
                mapped.getTotalElements(), mapped.getTotalPages());
    }

    private StockMovementResponse toResponse(StockMovement m) {
        return new StockMovementResponse(m.getId(), m.getProduct().getId(), m.getProduct().getSku(),
                m.getProduct().getName(), m.getMovementType().name(), m.getQuantityChange(),
                m.getStockBefore(), m.getStockAfter(), m.getReferenceCode(),
                m.getCreatedBy() != null ? m.getCreatedBy().getFullName() : null,
                m.getNote(), m.getCreatedAt());
    }
}
