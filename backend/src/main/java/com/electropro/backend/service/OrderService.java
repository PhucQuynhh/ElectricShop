package com.electropro.backend.service;

import com.electropro.backend.dto.CancelOrderRequest;
import com.electropro.backend.dto.CreateOrderRequest;
import com.electropro.backend.dto.OrderResponse;
import com.electropro.backend.dto.PageResponse;
import com.electropro.backend.entity.*;
import com.electropro.backend.exception.GlobalExceptionHandler.BadRequestException;
import com.electropro.backend.exception.GlobalExceptionHandler.NotFoundException;
import com.electropro.backend.repository.InvoiceRepository;
import com.electropro.backend.repository.OrderRepository;
import com.electropro.backend.repository.UserAddressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final InvoiceRepository invoiceRepository;
    private final UserAddressRepository userAddressRepository;
    private final StockService stockService;
    private final CodeGenerator codeGenerator;

    @Transactional
    public OrderResponse createOrder(User user, CreateOrderRequest req) {
        String name = req.customerName();
        String phone = req.customerPhone();
        String address = req.shippingAddress();
        if (user != null && req.addressId() != null) {
            UserAddress saved = userAddressRepository.findById(req.addressId())
                    .filter(a -> a.getUser().getId().equals(user.getId()))
                    .orElseThrow(() -> new BadRequestException("Địa chỉ không hợp lệ"));
            name = saved.getReceiverName();
            phone = saved.getReceiverPhone();
            address = saved.getFullAddress();
        }
        requireText(name, "Vui lòng nhập tên người nhận");
        requireText(phone, "Vui lòng nhập số điện thoại");
        requireText(address, "Vui lòng nhập địa chỉ giao hàng");

        boolean vat = req.requireVatInvoice();
        int vatRate = 0;
        if (vat) {
            vatRate = req.vatRate();
            if (vatRate != 8 && vatRate != 10) {
                throw new BadRequestException("Thuế suất VAT chỉ nhận 8 hoặc 10");
            }
            requireText(req.companyName(), "Vui lòng nhập tên công ty");
            requireText(req.companyAddress(), "Vui lòng nhập địa chỉ công ty");
            requireText(req.taxCode(), "Vui lòng nhập mã số thuế");
            InvoiceService.validateTaxCode(req.taxCode());
        }

        Order order = Order.builder()
                .orderCode(codeGenerator.nextOrderCode())
                .user(user)
                .customerName(name.trim())
                .customerPhone(phone.trim())
                .shippingAddress(address.trim())
                .vatRate(vatRate)
                .requireVatInvoice(vat)
                .paymentMethod(req.paymentMethod())
                .paymentStatus(PaymentStatus.PENDING)
                .orderStatus(OrderStatus.PENDING)
                .note(req.note())
                .build();

        Map<Long, Product> products = stockService.lockProducts(
                req.items().stream().map(CreateOrderRequest.OrderItemRequest::productId).toList());
        BigDecimal subtotal = BigDecimal.ZERO;
        for (CreateOrderRequest.OrderItemRequest itemReq : req.items()) {
            Product product = products.get(itemReq.productId());
            if (!product.isActive()) {
                throw new BadRequestException("Sản phẩm đã ngừng bán: " + product.getSku());
            }
            stockService.adjust(product, -itemReq.quantity(), MovementType.ORDER_DEDUCT,
                    order.getOrderCode(), user, "Trừ tồn cho đơn " + order.getOrderCode());
            BigDecimal unitPrice = product.getSalePrice() != null ? product.getSalePrice() : product.getPrice();
            order.getItems().add(OrderItem.builder()
                    .order(order).product(product).quantity(itemReq.quantity()).unitPrice(unitPrice)
                    .warrantyExpireDate(LocalDate.now().plusMonths(product.getWarrantyMonths()))
                    .build());
            subtotal = subtotal.add(unitPrice.multiply(BigDecimal.valueOf(itemReq.quantity())));
        }
        BigDecimal vatAmount = VatCalculator.vatAmount(subtotal, vatRate);
        order.setSubtotalAmount(subtotal);
        order.setVatAmount(vatAmount);
        order.setTotalAmount(subtotal.add(vatAmount));
        orderRepository.save(order);

        Invoice invoice = invoiceRepository.save(Invoice.builder()
                .invoiceNumber(codeGenerator.nextInvoiceNumber())
                .order(order)
                .invoiceType(vat ? InvoiceType.VAT_COMPANY : InvoiceType.RETAIL)
                .buyerName(order.getCustomerName())
                .companyName(vat ? req.companyName().trim() : null)
                .taxCode(vat ? req.taxCode().trim() : null)
                .companyAddress(vat ? req.companyAddress().trim() : null)
                .buyerEmail(req.buyerEmail())
                .subtotalAmount(subtotal).vatRate(vatRate).vatAmount(vatAmount)
                .totalAmount(order.getTotalAmount())
                .status(InvoiceStatus.DRAFT)
                .createdBy(user)
                .build());

        if (user != null && req.saveAddress() && req.addressId() == null) {
            boolean first = userAddressRepository.findByUserIdOrderByIsDefaultDescCreatedAtAsc(user.getId()).isEmpty();
            String label = req.addressLabel();
            userAddressRepository.save(UserAddress.builder()
                    .user(user)
                    .label(label == null || label.isBlank() ? "Địa chỉ mới" : label.trim())
                    .receiverName(order.getCustomerName())
                    .receiverPhone(order.getCustomerPhone())
                    .fullAddress(order.getShippingAddress())
                    .isDefault(first)
                    .build());
        }
        return toResponse(order, invoice);
    }

    @Transactional
    public OrderResponse cancelByCustomer(User user, Long orderId, CancelOrderRequest req) {
        Order order = lockOrder(orderId);
        if (!isOwner(order, user)) {
            throw new NotFoundException("Không tìm thấy đơn hàng");
        }
        if (order.getOrderStatus() != OrderStatus.PENDING) {
            throw new BadRequestException("Chỉ có thể hủy đơn đang chờ xác nhận");
        }
        return cancelOrder(order, req.reason(), user);
    }

    @Transactional
    public OrderResponse cancelByAdmin(User admin, Long orderId, CancelOrderRequest req) {
        Order order = lockOrder(orderId);
        requireOpen(order);
        return cancelOrder(order, req.reason(), admin);
    }

    private OrderResponse cancelOrder(Order order, String reason, User by) {
        order.setOrderStatus(OrderStatus.CANCELLED);
        order.setCancelReason(reason.trim());
        Map<Long, Product> products = stockService.lockProducts(
                order.getItems().stream().map(i -> i.getProduct().getId()).toList());
        for (OrderItem item : order.getItems()) {
            stockService.adjust(products.get(item.getProduct().getId()), item.getQuantity(),
                    MovementType.ORDER_CANCEL_RESTORE, order.getOrderCode(), by,
                    "Hoàn kho do hủy đơn " + order.getOrderCode());
        }
        Invoice invoice = findInvoice(order);
        if (invoice != null) {
            invoice.setStatus(InvoiceStatus.CANCELLED);
        }
        return toResponse(order, invoice);
    }

    @Transactional
    public OrderResponse updateStatusByAdmin(Long orderId, OrderStatus orderStatus, PaymentStatus paymentStatus) {
        Order order = lockOrder(orderId);
        if (orderStatus != null && orderStatus != order.getOrderStatus()) {
            requireOpen(order);
            if (orderStatus == OrderStatus.CANCELLED) {
                throw new BadRequestException("Hãy dùng chức năng hủy đơn để hoàn kho và hủy hóa đơn");
            }
            if (orderStatus.ordinal() < order.getOrderStatus().ordinal()) {
                throw new BadRequestException("Không thể chuyển đơn về trạng thái trước đó");
            }
            order.setOrderStatus(orderStatus);
        }
        if (paymentStatus != null) {
            if (order.getOrderStatus() == OrderStatus.CANCELLED) {
                throw new BadRequestException("Đơn đã hủy không thể cập nhật thanh toán");
            }
            order.setPaymentStatus(paymentStatus);
        }
        return toResponse(order, findInvoice(order));
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> history(User user, int page, int size) {
        return PageResponse.of(orderRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId(), PageRequest.of(page, Math.min(size, 100)))
                .map(o -> toResponse(o, findInvoice(o))));
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> adminList(OrderStatus status, String keyword, int page, int size) {
        Specification<Order> spec = (root, q, cb) -> cb.conjunction();
        if (status != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("orderStatus"), status));
        }
        if (keyword != null && !keyword.isBlank()) {
            String kw = "%" + keyword.trim().toLowerCase() + "%";
            spec = spec.and((root, q, cb) -> cb.or(
                    cb.like(cb.lower(root.get("orderCode")), kw),
                    cb.like(cb.lower(root.get("customerName")), kw),
                    cb.like(root.get("customerPhone"), kw)));
        }
        return PageResponse.of(orderRepository
                .findAll(spec, PageRequest.of(page, Math.min(size, 100), Sort.by(Sort.Direction.DESC, "createdAt", "id")))
                .map(o -> toResponse(o, findInvoice(o))));
    }

    @Transactional(readOnly = true)
    public OrderResponse detail(User user, Long id) {
        Order order = orderRepository.findById(id)
                .filter(o -> user.getRole() == Role.ADMIN || isOwner(o, user))
                .orElseThrow(() -> new NotFoundException("Không tìm thấy đơn hàng"));
        return toResponse(order, findInvoice(order));
    }

    static boolean isOwner(Order order, User user) {
        return order.getUser() != null && order.getUser().getId().equals(user.getId());
    }

    private Order lockOrder(Long id) {
        return orderRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy đơn hàng"));
    }

    private static void requireOpen(Order order) {
        if (order.getOrderStatus() == OrderStatus.CANCELLED || order.getOrderStatus() == OrderStatus.COMPLETED) {
            throw new BadRequestException("Đơn đã hoàn tất hoặc đã hủy, không thể thay đổi");
        }
    }

    private static void requireText(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new BadRequestException(message);
        }
    }

    private Invoice findInvoice(Order order) {
        return invoiceRepository.findByOrderId(order.getId()).orElse(null);
    }

    private OrderResponse toResponse(Order o, Invoice invoice) {
        List<OrderResponse.OrderItemResponse> items = o.getItems().stream()
                .map(i -> new OrderResponse.OrderItemResponse(
                        i.getId(), i.getProduct().getId(), i.getProduct().getSku(), i.getProduct().getName(),
                        i.getProduct().getUnit(), i.getQuantity(), i.getUnitPrice(),
                        i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())),
                        i.getWarrantyExpireDate()))
                .toList();
        OrderResponse.InvoiceBrief invoiceBrief = invoice != null
                ? new OrderResponse.InvoiceBrief(invoice.getId(), invoice.getInvoiceNumber(),
                        invoice.getInvoiceType().name(), invoice.getStatus().name())
                : null;
        return new OrderResponse(o.getId(), o.getOrderCode(), o.getCustomerName(), o.getCustomerPhone(),
                o.getShippingAddress(), o.getSubtotalAmount(), o.getVatRate(), o.getVatAmount(),
                o.getTotalAmount(), o.isRequireVatInvoice(), o.getPaymentMethod().name(),
                o.getPaymentStatus().name(), o.getOrderStatus().name(), o.getCancelReason(),
                o.getNote(), o.getCreatedAt(), items, invoiceBrief);
    }
}
