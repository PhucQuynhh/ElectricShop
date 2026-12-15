package com.electropro.backend.config;

import com.electropro.backend.entity.*;
import com.electropro.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final UserAddressRepository userAddressRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;
    private final SupplierRepository supplierRepository;
    private final InventoryReceiptRepository inventoryReceiptRepository;
    private final StockMovementRepository stockMovementRepository;
    private final OrderRepository orderRepository;
    private final InvoiceRepository invoiceRepository;
    private final PasswordEncoder passwordEncoder;

    private User admin;
    private User customer;
    private int pnkSeq = 0;
    private int pxkSeq = 0;
    private int epSeq = 0;
    private int hdSeq = 0;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Data already initialized, skipping seed.");
            return;
        }
        log.info("Seeding ElectroPro sample data...");

        seedUsersAndAddresses();
        List<Category> categories = seedCategories();
        List<Brand> brands = seedBrands();
        List<Supplier> suppliers = seedSuppliers();
        List<Product> products = seedProducts(categories, brands);
        seedInventoryReceipts(suppliers, products, admin);
        seedOrdersAndInvoices(products);

        log.info("Seed completed: {} products, {} receipts, {} orders, {} invoices.",
                products.size(), inventoryReceiptRepository.count(), orderRepository.count(), invoiceRepository.count());
    }

    // ============================== USERS ==============================

    private void seedUsersAndAddresses() {
        admin = User.builder()
                .fullName("Quản trị viên ElectroPro")
                .email("admin@electropro.vn")
                .phone("0901000001")
                .passwordHash(passwordEncoder.encode("Admin@123"))
                .role(Role.ADMIN)
                .build();
        userRepository.save(admin);

        customer = User.builder()
                .fullName("Nguyễn Văn Khách")
                .email("khachhang@gmail.com")
                .phone("0912345678")
                .passwordHash(passwordEncoder.encode("User@123"))
                .role(Role.CUSTOMER)
                .build();
        userRepository.save(customer);

        userAddressRepository.save(UserAddress.builder()
                .user(customer)
                .label("Nhà riêng")
                .receiverName("Nguyễn Văn Khách")
                .receiverPhone("0912345678")
                .fullAddress("Số 15, ngõ 12, phố Hoàng Quốc Việt, Cầu Giấy, Hà Nội")
                .note("Gọi trước 30 phút")
                .isDefault(true)
                .build());
        userAddressRepository.save(UserAddress.builder()
                .user(customer)
                .label("Công trình Cầu Giấy")
                .receiverName("Trần Minh Cai")
                .receiverPhone("0987654321")
                .fullAddress("Công trình chung cư HH2, đường Phạm Hùng, Cầu Giấy, Hà Nội")
                .note("Giao cho cai thầu Trần Minh Cai")
                .isDefault(false)
                .build());
        userAddressRepository.save(UserAddress.builder()
                .user(customer)
                .label("Kho vật tư")
                .receiverName("Nguyễn Văn Khách")
                .receiverPhone("0912345678")
                .fullAddress("Kho số 3, chợ Phùng Khoang, Nam Từ Liêm, Hà Nội")
                .note(null)
                .isDefault(false)
                .build());
    }

    // ====================== CATEGORIES & BRANDS ========================

    private List<Category> seedCategories() {
        return List.of(
                categoryRepository.save(Category.builder()
                        .name("Công tắc & Ổ cắm")
                        .slug("cong-tac-o-cam")
                        .description("Công tắc, ổ cắm âm nổi các hãng chính hãng")
                        .build()),
                categoryRepository.save(Category.builder()
                        .name("Đèn LED")
                        .slug("den-led")
                        .description("Đèn LED âm trần, đèn tuýp, đèn pha, đèn ốp trần")
                        .build()),
                categoryRepository.save(Category.builder()
                        .name("Dây & Cáp điện")
                        .slug("day-cap-dien")
                        .description("Dây điện Cadivi, cáp điện các loại")
                        .build()),
                categoryRepository.save(Category.builder()
                        .name("Aptomat / CB")
                        .slug("aptomat-cb")
                        .description("Aptomat chống giật, thiết bị bảo vệ")
                        .build()),
                categoryRepository.save(Category.builder()
                        .name("Ống luồn dây & Tủ điện")
                        .slug("ong-tu-dien")
                        .description("Ống luồn dây tròn, ống luồn dây phẳng, tủ điện")
                        .build())
        );
    }

    private List<Brand> seedBrands() {
        return List.of(
                brandRepository.save(Brand.builder().name("Panasonic").slug("panasonic").build()),
                brandRepository.save(Brand.builder().name("Schneider").slug("schneider").build()),
                brandRepository.save(Brand.builder().name("Rạng Đông").slug("rang-dong").build()),
                brandRepository.save(Brand.builder().name("Cadivi").slug("cadivi").build()),
                brandRepository.save(Brand.builder().name("Sino").slug("sino").build())
        );
    }

    private List<Supplier> seedSuppliers() {
        return List.of(
                supplierRepository.save(Supplier.builder()
                        .code("NCC-01")
                        .name("Công ty TNHH Điện Nacional")
                        .contactPerson("Lê Văn Sơn")
                        .phone("0903111222")
                        .email("kinhdoanh@nacional.vn")
                        .address("123 Giải Phóng, Hai Bà Trưng, Hà Nội")
                        .taxCode("0101234567")
                        .note("Nhà phân phối Panasonic khu vực miền Bắc")
                        .build()),
                supplierRepository.save(Supplier.builder()
                        .code("NCC-02")
                        .name("Công ty CP Thương mại Sài Gòn Điện")
                        .contactPerson("Phạm Thị Hồng")
                        .phone("0918222333")
                        .email("hongpham@sgdien.com.vn")
                        .address("456 Trường Chinh, Tân Bình, TP. Hồ Chí Minh")
                        .taxCode("0309876543")
                        .note("Nhà phân phối Rạng Đông, Sino")
                        .build()),
                supplierRepository.save(Supplier.builder()
                        .code("NCC-03")
                        .name("DNTN Cáp điện Cadivi Miền Bắc")
                        .contactPerson("Vũ Đình Thắng")
                        .phone("0977333444")
                        .email("thangvd@cadivimb.vn")
                        .address("789 Nguyễn Trãi, Thanh Xuân, Hà Nội")
                        .taxCode("0105556667")
                        .note("Đại lý cấp 1 Cadivi")
                        .build())
        );
    }

    // ============================ PRODUCTS =============================

    private List<Product> seedProducts(List<Category> categories, List<Brand> brands) {
        Category catSwitch = categories.get(0);
        Category catLed = categories.get(1);
        Category catCable = categories.get(2);
        Category catCb = categories.get(3);
        Category catTrunking = categories.get(4);
        Brand panasonic = brands.get(0);
        Brand schneider = brands.get(1);
        Brand rangDong = brands.get(2);
        Brand cadivi = brands.get(3);
        Brand sino = brands.get(4);

        List<Product> products = new ArrayList<>();

        // ---- Công tắc & Ổ cắm ----
        products.add(product("PAN-CT-1C-W", "Công tắc 1 cực ngang Panasonic Wonder", catSwitch, panasonic, "Cái",
                "38000", "45000", null, 120, 12,
                "Công tắc 1 cực Panasonic series Wonder, nhựa PC chống cháy, độ bền cao.", 4,
                spec("Điện áp", "250V AC"), spec("Dòng định mức", "10A"), spec("Chất liệu", "Nhựa PC chống cháy"),
                spec("Tiêu chuẩn bảo vệ IP", "IP20"), spec("Xuất xứ", "Thái Lan")));
        products.add(product("PAN-OC-2P-W", "Ổ cắm âm 2 cực có tiếp địa Panasonic Wonder", catSwitch, panasonic, "Cái",
                "42000", "52000", null, 100, 10,
                "Ổ cắm 2 cực có tiếp địa, tiếp điểm đồng mạ niken.", 4,
                spec("Điện áp", "250V AC"), spec("Dòng định mức", "10A"), spec("Chất liệu", "Nhựa PC chống cháy"),
                spec("Xuất xứ", "Thái Lan")));
        products.add(product("SCH-CT-2C-G", "Công tắc 2 cực dọc Schneider Opale", catSwitch, schneider, "Cái",
                "95000", "118000", "105000", 80, 10,
                "Công tắc 2 cực Schneider Opale, vỏ ABS màu trắng ngà, chuẩn Pháp.", 6,
                spec("Điện áp", "250V AC"), spec("Dòng định mức", "10A"), spec("Chất liệu", "ABS chống cháy"),
                spec("Tiêu chuẩn bảo vệ IP", "IP20"), spec("Xuất xứ", "Việt Nam")));

        // ---- Đèn LED ----
        products.add(product("RD-LED-9W-DL", "Đèn LED tròn 9W 6500K Rạng Đông", catLed, rangDong, "Cái",
                "48000", "62000", "55000", 200, 20,
                "Đèn LED tròn Rạng Đông 9W ánh sáng trắng lạnh, tuổi thọ 25.000 giờ.", 12,
                spec("Công suất", "9W"), spec("Điện áp", "220V AC"), spec("Nhiệt độ màu", "6500K"),
                spec("Quang thông", "810 lm"), spec("Xuất xứ", "Việt Nam")));
        products.add(product("RD-LED-12W-BL", "Đèn LED ốp trần 12W Rạng Đông", catLed, rangDong, "Cái",
                "65000", "82000", null, 150, 15,
                "Đèn LED ốp trần siêu mỏng, phủ sáng đều, tiết kiệm 90% điện.", 12,
                spec("Công suất", "12W"), spec("Điện áp", "220V AC"), spec("Nhiệt độ màu", "6500K"),
                spec("Quang thông", "1080 lm"), spec("Xuất xứ", "Việt Nam")));
        products.add(product("RD-LED-T8-18W", "Đèn LED tuýp T8 18W 120cm Rạng Đông", catLed, rangDong, "Cái",
                "72000", "89000", null, 180, 20,
                "Đèn LED tuýp T8 120cm thay thế đèn huỳnh quang, không chứa thủy ngân.", 12,
                spec("Công suất", "18W"), spec("Điện áp", "220V AC"), spec("Nhiệt độ màu", "6500K"),
                spec("Quang thông", "1750 lm"), spec("Xuất xứ", "Việt Nam")));
        products.add(product("RD-PHA-50W-LED", "Đèn pha LED 50W Rạng Đông", catLed, rangDong, "Cái",
                "185000", "235000", null, 60, 10,
                "Đèn pha LED 50W dùng cho công trình, sân vườn, tiêu chuẩn IP66.", 12,
                spec("Công suất", "50W"), spec("Điện áp", "220V AC"), spec("Tiêu chuẩn bảo vệ IP", "IP66"),
                spec("Quang thông", "4500 lm"), spec("Xuất xứ", "Việt Nam")));

        // ---- Dây & Cáp điện ----
        products.add(product("CAD-DX-1.5", "Dây điện DX 1.5mm² Cadivi (cuộn 100m)", catCable, cadivi, "Cuộn",
                "335000", "398000", null, 90, 10,
                "Dây điện trơn lõi đồng 1.5mm² CV 1.5, cuộn 100m, tiêu chuẩn TCVN.", 12,
                spec("Tiết diện", "1.5 mm²"), spec("Điện áp chịu", "450/750V"), spec("Chất liệu cách điện", "PVC"),
                spec("Tiêu chuẩn", "TCVN 6610-22"), spec("Xuất xứ", "Việt Nam")));
        products.add(product("CAD-DX-2.5", "Dây điện DX 2.5mm² Cadivi (cuộn 100m)", catCable, cadivi, "Cuộn",
                "530000", "625000", null, 85, 10,
                "Dây điện trơn lõi đồng 2.5mm² CV 2.5, dùng cho công trình dân dụng.", 12,
                spec("Tiết diện", "2.5 mm²"), spec("Điện áp chịu", "450/750V"), spec("Chất liệu cách điện", "PVC"),
                spec("Tiêu chuẩn", "TCVN 6610-22"), spec("Xuất xứ", "Việt Nam")));
        products.add(product("CAD-DX-4.0", "Dây điện DX 4.0mm² Cadivi (cuộn 100m)", catCable, cadivi, "Cuộn",
                "845000", "995000", null, 50, 10,
                "Dây điện trơn lõi đồng 4.0mm² CV 4.0 cho đường điện chính.", 12,
                spec("Tiết diện", "4.0 mm²"), spec("Điện áp chịu", "450/750V"), spec("Chất liệu cách điện", "PVC"),
                spec("Tiêu chuẩn", "TCVN 6610-22"), spec("Xuất xứ", "Việt Nam")));

        // ---- Aptomat / CB ----
        products.add(product("SINO-CB-1P-16A", "Aptomat 1P 16A Sino (chống quá tải ngắn mạch)", catCb, sino, "Cái",
                "58000", "72000", null, 140, 15,
                "Aptomat 1 cực 16A Sino bảo vệ quá tải và ngắn mạch cho công trình.", 6,
                spec("Điện áp", "230V AC"), spec("Dòng định mức", "16A"), spec("Số cực", "1P"),
                spec("Khả năng cắt", "6kA"), spec("Xuất xứ", "Việt Nam")));
        products.add(product("SINO-CB-2P-32A", "Aptomat 2P 32A Sino (chống quá tải ngắn mạch)", catCb, sino, "Cái",
                "125000", "155000", "142000", 95, 10,
                "Aptomat 2 cực 32A Sino dùng cho tổng cấp điện nhà phố.", 6,
                spec("Điện áp", "230/400V AC"), spec("Dòng định mức", "32A"), spec("Số cực", "2P"),
                spec("Khả năng cắt", "6kA"), spec("Xuất xứ", "Việt Nam")));
        products.add(product("SINO-CBR-30mA-2P", "Aptomat chống giật 2P 40A/30mA Sino", catCb, sino, "Cái",
                "220000", "278000", null, 65, 10,
                "Aptomat chống giật 2P 40A dòng rò 30mA, bảo vệ an toàn cho người dùng.", 6,
                spec("Điện áp", "230/400V AC"), spec("Dòng định mức", "40A"), spec("Dòng rò", "30mA"),
                spec("Số cực", "2P"), spec("Xuất xứ", "Việt Nam")));

        // ---- Ống luồn dây & Tủ điện ----
        products.add(product("SINO-ONG-T20", "Ống luồn dây tròn PVC 20mm (bộ 10 cây)", catTrunking, sino, "Bộ",
                "58000", "72000", null, 110, 15,
                "Ống luồn dây tròn PVC cứng 20mm, mỗi cây 2.9m, bộ 10 cây.", 6,
                spec("Đường kính", "20mm"), spec("Chiều dài cây", "2.9 m"), spec("Chất liệu", "PVC cứng"),
                spec("Tiêu chuẩn bảo vệ IP", "IP55"), spec("Xuất xứ", "Việt Nam")));
        products.add(product("SINO-TU-36L", "Tủ điện treo tường 36 lộ Sino", catTrunking, sino, "Cái",
                "420000", "520000", null, 4, 5,
                "Tủ điện nhựa 36 lộ treo tường, dùng cho hộ dân dụng và công trình nhỏ.", 6,
                spec("Số lộ", "36 lộ"), spec("Chất liệu", "Nhựa ABS"), spec("Kiểu lắp", "Treo tường"),
                spec("Tiêu chuẩn bảo vệ IP", "IP40"), spec("Xuất xứ", "Việt Nam")));

        return productRepository.saveAll(products);
    }

    private Product product(String sku, String name, Category category, Brand brand, String unit,
                            String costPrice, String price, String salePrice, int stock, int minThreshold,
                            String shortDesc, int warrantyMonths, SpecPair... specs) {
        Product p = Product.builder()
                .sku(sku)
                .name(name)
                .slug(sku.toLowerCase().replace('.', '-'))
                .category(category)
                .brand(brand)
                .unit(unit)
                .costPrice(new BigDecimal(costPrice))
                .price(new BigDecimal(price))
                .salePrice(salePrice != null ? new BigDecimal(salePrice) : null)
                .stockQuantity(stock)
                .minStockThreshold(minThreshold)
                .warrantyMonths(warrantyMonths)
                .shortDescription(shortDesc)
                .isActive(true)
                .build();
        for (SpecPair s : specs) {
            p.addSpec(s.key(), s.value());
        }
        return p;
    }

    private static Product bySku(List<Product> products, String sku) {
        return products.stream().filter(p -> p.getSku().equals(sku)).findFirst().orElseThrow();
    }

    private record SpecPair(String key, String value) {
    }

    private static SpecPair spec(String key, String value) {
        return new SpecPair(key, value);
    }

    // ====================== INVENTORY RECEIPTS =========================

    private void seedInventoryReceipts(List<Supplier> suppliers, List<Product> products, User createdBy) {
        Supplier ncc1 = suppliers.get(0);
        Supplier ncc3 = suppliers.get(2);
        String today = LocalDate.now().format(TODAY_FORMAT);

        InventoryReceipt pnk1 = InventoryReceipt.builder()
                .receiptCode(receiptCode("PNK", today))
                .type(ReceiptType.IMPORT)
                .supplier(ncc1)
                .reason("Nhập hàng định kỳ")
                .note("Nhập đợt công tắc ổ cắm tháng 12")
                .createdBy(createdBy)
                .build();
        BigDecimal total1 = BigDecimal.ZERO;
        Product ct1c = bySku(products, "PAN-CT-1C-W"), oc2p = bySku(products, "PAN-OC-2P-W"), sch2c = bySku(products, "SCH-CT-2C-G");
        pnk1.addItem(ct1c, 100, ct1c.getCostPrice());
        pnk1.addItem(oc2p, 80, oc2p.getCostPrice());
        pnk1.addItem(sch2c, 50, sch2c.getCostPrice());
        for (InventoryReceiptItem item : pnk1.getItems()) {
            total1 = total1.add(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        }
        pnk1.setTotalAmount(total1);
        inventoryReceiptRepository.save(pnk1);
        for (InventoryReceiptItem item : pnk1.getItems()) {
            adjustStock(item.getProduct(), item.getQuantity(), MovementType.IMPORT, pnk1.getReceiptCode(), createdBy, "Nhập từ " + ncc1.getName());
        }

        // PNK-2: nhập dây điện + aptomat từ NCC-03
        InventoryReceipt pnk2 = InventoryReceipt.builder()
                .receiptCode(receiptCode("PNK", today))
                .type(ReceiptType.IMPORT)
                .supplier(ncc3)
                .reason("Nhập hàng định kỳ")
                .note("Nhập dây Cadivi + aptomat Sino")
                .createdBy(createdBy)
                .build();
        BigDecimal total2 = BigDecimal.ZERO;
        Product dx15 = bySku(products, "CAD-DX-1.5"), dx25 = bySku(products, "CAD-DX-2.5"), cb1p = bySku(products, "SINO-CB-1P-16A");
        pnk2.addItem(dx15, 60, dx15.getCostPrice());
        pnk2.addItem(dx25, 50, dx25.getCostPrice());
        pnk2.addItem(cb1p, 80, cb1p.getCostPrice());
        for (InventoryReceiptItem item : pnk2.getItems()) {
            total2 = total2.add(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        }
        pnk2.setTotalAmount(total2);
        inventoryReceiptRepository.save(pnk2);
        for (InventoryReceiptItem item : pnk2.getItems()) {
            adjustStock(item.getProduct(), item.getQuantity(), MovementType.IMPORT, pnk2.getReceiptCode(), createdBy, "Nhập từ " + ncc3.getName());
        }
    }

    private void adjustStock(Product product, int change, MovementType type, String ref, User by, String note) {
        int before = product.getStockQuantity();
        int after = before + change;
        product.setStockQuantity(after);
        productRepository.save(product);
        stockMovementRepository.save(StockMovement.builder()
                .product(product)
                .movementType(type)
                .quantityChange(change)
                .stockBefore(before)
                .stockAfter(after)
                .referenceCode(ref)
                .createdBy(by)
                .note(note)
                .build());
    }

    private String receiptCode(String prefix, String datePart) {
        if ("PNK".equals(prefix)) {
            pnkSeq++;
            return String.format("%s-%s-%03d", prefix, datePart, pnkSeq);
        }
        pxkSeq++;
        return String.format("%s-%s-%03d", prefix, datePart, pxkSeq);
    }

    private String orderCode(String datePart) {
        epSeq++;
        return String.format("EP-%s-%03d", datePart, epSeq);
    }

    private String invoiceNumber(String datePart) {
        hdSeq++;
        return String.format("HD-%s-%03d", datePart, hdSeq);
    }

    private static final java.time.format.DateTimeFormatter TODAY_FORMAT =
            java.time.format.DateTimeFormatter.ofPattern("yyyyMMdd");

    // ======================= ORDERS & INVOICES =========================

    private void seedOrdersAndInvoices(List<Product> products) {
        String today = LocalDate.now().format(TODAY_FORMAT);

        // ---- Đơn 1: bán lẻ COD, không VAT, đã hoàn tất ----
        Product led9 = bySku(products, "RD-LED-9W-DL"), ledBop = bySku(products, "RD-LED-12W-BL");
        Order order1 = Order.builder()
                .orderCode(orderCode(today))
                .user(customer)
                .customerName(customer.getFullName())
                .customerPhone(customer.getPhone())
                .shippingAddress("Số 15, ngõ 12, phố Hoàng Quốc Việt, Cầu Giấy, Hà Nội")
                .vatRate(0)
                .requireVatInvoice(false)
                .paymentMethod(PaymentMethod.COD)
                .paymentStatus(PaymentStatus.PAID)
                .orderStatus(OrderStatus.COMPLETED)
                .build();
        BigDecimal sub1 = BigDecimal.ZERO;
        sub1 = sub1.add(addItem(order1, led9, 4));
        sub1 = sub1.add(addItem(order1, ledBop, 2));
        order1.setSubtotalAmount(sub1);
        order1.setVatAmount(BigDecimal.ZERO);
        order1.setTotalAmount(sub1);
        setWarranty(order1);
        orderRepository.save(order1);

        Invoice inv1 = Invoice.builder()
                .invoiceNumber(invoiceNumber(today))
                .order(order1)
                .invoiceType(InvoiceType.RETAIL)
                .buyerName(order1.getCustomerName())
                .buyerEmail(customer.getEmail())
                .subtotalAmount(sub1)
                .vatRate(0)
                .vatAmount(BigDecimal.ZERO)
                .totalAmount(sub1)
                .status(InvoiceStatus.ISSUED)
                .issuedAt(order1.getCreatedAt())
                .createdBy(admin)
                .build();
        invoiceRepository.save(inv1);

        // ---- Đơn 2: công trình, xuất hóa đơn VAT 8%, đang PENDING ----
        Product dx25 = bySku(products, "CAD-DX-2.5"), cb2p = bySku(products, "SINO-CB-2P-32A");
        Order order2 = Order.builder()
                .orderCode(orderCode(today))
                .user(customer)
                .customerName("Công ty TNHH Xây dựng An Phát")
                .customerPhone(customer.getPhone())
                .shippingAddress("Công trình chung cư HH2, đường Phạm Hùng, Cầu Giấy, Hà Nội")
                .vatRate(8)
                .requireVatInvoice(true)
                .paymentMethod(PaymentMethod.BANK_TRANSFER_QR)
                .paymentStatus(PaymentStatus.PENDING)
                .orderStatus(OrderStatus.PENDING)
                .note("Giao hàng giờ hành chính, xuất hóa đơn VAT")
                .build();
        BigDecimal sub2 = BigDecimal.ZERO;
        sub2 = sub2.add(addItem(order2, dx25, 6));
        sub2 = sub2.add(addItem(order2, cb2p, 3));
        order2.setSubtotalAmount(sub2);
        BigDecimal vat2 = sub2.multiply(new BigDecimal("0.08")).setScale(0, java.math.RoundingMode.HALF_UP);
        order2.setVatAmount(vat2);
        order2.setTotalAmount(sub2.add(vat2));
        setWarranty(order2);
        orderRepository.save(order2);

        Invoice inv2 = Invoice.builder()
                .invoiceNumber(invoiceNumber(today))
                .order(order2)
                .invoiceType(InvoiceType.VAT_COMPANY)
                .buyerName("Công ty TNHH Xây dựng An Phát")
                .companyName("CÔNG TY TNHH XÂY DỰNG AN PHÁT")
                .taxCode("0107654321")
                .companyAddress("88 Đường Láng, Đống Đa, Hà Nội")
                .buyerEmail("ke-toan@anphat.vn")
                .subtotalAmount(sub2)
                .vatRate(8)
                .vatAmount(vat2)
                .totalAmount(sub2.add(vat2))
                .status(InvoiceStatus.DRAFT)
                .createdBy(admin)
                .build();
        invoiceRepository.save(inv2);

        for (Order order : List.of(order1, order2)) {
            for (OrderItem item : order.getItems()) {
                adjustStock(item.getProduct(), -item.getQuantity(), MovementType.ORDER_DEDUCT, order.getOrderCode(), null, "Trừ tồn cho đơn " + order.getOrderCode());
            }
        }
    }

    private BigDecimal addItem(Order order, Product p, int qty) {
        BigDecimal unit = p.getSalePrice() != null ? p.getSalePrice() : p.getPrice();
        OrderItem item = OrderItem.builder()
                .order(order)
                .product(p)
                .quantity(qty)
                .unitPrice(unit)
                .build();
        order.getItems().add(item);
        return unit.multiply(BigDecimal.valueOf(qty));
    }

    private void setWarranty(Order order) {
        for (OrderItem item : order.getItems()) {
            item.setWarrantyExpireDate(LocalDate.now().plusMonths(item.getProduct().getWarrantyMonths()));
        }
    }
}
