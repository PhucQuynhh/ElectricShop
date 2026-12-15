package com.electropro.backend.service;

import com.electropro.backend.dto.WarrantyResponse;
import com.electropro.backend.entity.Order;
import com.electropro.backend.entity.OrderStatus;
import com.electropro.backend.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WarrantyService {

    private final OrderRepository orderRepository;

    @Transactional(readOnly = true)
    public List<WarrantyResponse> lookup(String query) {
        String q = query.trim();
        List<Order> orders = q.toUpperCase().startsWith("EP-")
                ? orderRepository.findByOrderCodeIgnoreCase(q).stream().toList()
                : orderRepository.findByCustomerPhoneOrderByCreatedAtDesc(q);
        return orders.stream()
                .filter(o -> o.getOrderStatus() != OrderStatus.CANCELLED)
                .map(this::toResponse).toList();
    }

    private WarrantyResponse toResponse(Order o) {
        LocalDate today = LocalDate.now();
        String phone = o.getCustomerPhone();
        return new WarrantyResponse(o.getOrderCode(),
                phone.substring(0, 3) + "****" + phone.substring(phone.length() - 3),
                o.getCreatedAt().toLocalDate(),
                o.getItems().stream().map(i -> new WarrantyResponse.WarrantyItem(
                        i.getProduct().getSku(), i.getProduct().getName(), i.getQuantity(), i.getWarrantyExpireDate(),
                        i.getWarrantyExpireDate() != null && !i.getWarrantyExpireDate().isBefore(today))).toList());
    }
}
