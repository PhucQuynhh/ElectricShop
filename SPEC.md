# SPEC.md — Hệ Thống Bán Thiết Bị Điện Dân Dụng, Quản Lý Kho & Hóa Đơn VAT (ElectroPro)

## 1. Tổng quan dự án
Xây dựng hệ thống thương mại điện tử hoàn chỉnh chuyên bán **thiết bị điện dân dụng** (công tắc, ổ cắm, đèn LED, dây cáp điện, aptomat/CB, ống luồn dây, tủ điện và phụ kiện) phục vụ cả khách lẻ và thợ điện/nhà thầu. Hệ thống tích hợp đầy đủ **quản lý tài khoản & sổ công trình**, **quản lý kho nâng cao** và **quản lý hóa đơn / xuất hóa đơn VAT**.

## 2. Tech Stack & Kiến trúc
- **Backend:** Java 17+, Spring Boot 3.x (Spring Web, Spring Data JPA, Spring Security + JWT, Validation, Lombok).
- **Database:** Microsoft SQL Server (Hibernate/JPA auto-ddl hoặc Flyway migration, có `DataInitializer` tạo sẵn dữ liệu mẫu).
- **Frontend:** React (Vite + TypeScript) + Tailwind CSS + Lucide Icons + Axios + React Router.
- **Kiến trúc thư mục (Monorepo):**
  - `/backend`: Maven project (Spring Boot REST API, chạy cổng `8080`).
  - `/frontend`: Vite React project (chạy cổng `5173`, proxy `/api` sang `8080`).

## 3. Phong cách UI/UX
- **Tông màu:** Chuyên nghiệp, kỹ thuật — Xanh dương đậm (`#0F4C81` / `#1D4ED8`) làm chủ đạo, nền trắng (`#FFFFFF`) & xám nhạt (`#F8FAFC`), chữ xám đen (`#0F172A`), cảnh báo/khuyến mãi màu cam (`#EA580C`).
- **Bố cục:** Rõ ràng, ưu tiên tra cứu nhanh mã SKU và thông số kỹ thuật. Responsive trên cả Desktop và Mobile.
- **Ngôn ngữ hiển thị:** Tiếng Việt 100%, định dạng tiền tệ VNĐ (VD: `125.000 ₫`).

## 4. Thiết kế Cơ sở dữ liệu (SQL Server)

### A. Nhóm Người dùng & Bán hàng
1. `users`: `id`, `full_name`, `email` (nullable, unique nếu có), `phone` (nullable, unique nếu có — **bắt buộc có ít nhất `email` hoặc `phone`**), `password_hash`, `role` (`CUSTOMER`, `ADMIN`), `created_at`.
2. `user_addresses` (Sổ địa chỉ / Nhiều công trình): `id`, `user_id` (FK `users.id`), `label` (VD: `Nhà riêng`, `Công trình Cầu Giấy`, `Kho vật tư`), `receiver_name`, `receiver_phone`, `full_address`, `note` (VD: `Gọi trước 30 phút cho cai thầu`), `is_default` (boolean), `created_at`.
3. `password_reset_tokens` (Quên mật khẩu): `id`, `user_id` (FK `users.id`), `token_or_otp` (mã OTP 6 số), `channel` (`EMAIL`, `PHONE`), `expired_at` (hết hạn sau 15 phút), `is_used` (boolean), `created_at`.
4. `categories`: `id`, `name`, `slug`, `description`, `icon_url`.
5. `brands`: `id`, `name`, `slug`, `logo_url`.
6. `products`: `id`, `sku` (unique), `name`, `slug`, `category_id`, `brand_id`, `unit` (`Cái`, `Bộ`, `Cuộn`, `Mét`, `Hộp`), `cost_price` (giá vốn/nhập gần nhất), `price`, `sale_price`, `stock_quantity`, `min_stock_threshold` (mặc định `10`), `warranty_months`, `image_url`, `short_description`, `description`, `is_active`, `created_at`.
7. `product_specs`: `id`, `product_id`, `spec_key`, `spec_value` (`Công suất`, `Điện áp`, `Dòng định mức`, `Tiêu chuẩn bảo vệ IP`, `Chất liệu`, `Xuất xứ`).
8. `orders`: `id`, `order_code` (VD: `EP-20261214-001`), `user_id` (nullable), `customer_name`, `customer_phone`, `shipping_address`, `subtotal_amount`, `vat_rate` (`0`, `8`, hoặc `10`), `vat_amount`, `total_amount`, `require_vat_invoice` (boolean), `payment_method` (`COD`, `BANK_TRANSFER_QR`), `payment_status` (`PENDING`, `PAID`), `order_status` (`PENDING`, `CONFIRMED`, `SHIPPING`, `COMPLETED`, `CANCELLED`), `cancel_reason` (nullable), `note`, `created_at`.
9. `order_items`: `id`, `order_id`, `product_id`, `quantity`, `unit_price`, `warranty_expire_date`.
10. `quote_requests` (Yêu cầu báo giá sỉ/nhà thầu): `id`, `customer_name`, `company_name`, `phone`, `email`, `project_type`, `note`, `status` (`NEW`, `CONTACTED`, `QUOTED`, `CLOSED`), `created_at`.

### B. Nhóm Quản lý Kho nâng cao
11. `suppliers` (Nhà cung cấp): `id`, `code` (VD: `NCC-01`), `name`, `contact_person`, `phone`, `email`, `address`, `tax_code`, `note`, `is_active`, `created_at`.
12. `inventory_receipts` (Phiếu nhập kho & Phiếu xuất kho): `id`, `receipt_code` (`PNK-20261214-001` / `PXK-20261214-001`), `type` (`IMPORT`, `EXPORT`), `supplier_id` (nullable — bắt buộc khi `IMPORT`), `reason` (`Nhập hàng định kỳ`, `Xuất công trình`, `Xuất hủy hàng lỗi`, `Kiểm kê điều chỉnh`), `total_amount`, `note`, `created_by` (FK `users.id`), `created_at`.
13. `inventory_receipt_items` (Chi tiết phiếu nhập/xuất): `id`, `receipt_id`, `product_id`, `quantity`, `unit_price`.
14. `stock_movements` (Lịch sử biến động tồn kho / Thẻ kho): `id`, `product_id`, `movement_type` (`IMPORT`, `EXPORT`, `ORDER_DEDUCT`, `ORDER_CANCEL_RESTORE`, `ADJUSTMENT`), `quantity_change` (dương khi tăng, âm khi giảm), `stock_before`, `stock_after`, `reference_code` (`PNK-...`, `PXK-...`, `EP-...`), `created_by` (FK `users.id`, nullable), `note`, `created_at`.

### C. Nhóm Quản lý Hóa đơn & Thuế VAT
15. `invoices`: `id`, `invoice_number` (unique, VD: `HD-20261214-001`), `order_id` (FK `orders.id`, unique), `invoice_type` (`RETAIL` - Hóa đơn bán lẻ, `VAT_COMPANY` - Hóa đơn GTGT công ty), `buyer_name`, `company_name` (nullable), `tax_code` (Mã số thuế, nullable), `company_address` (nullable), `buyer_email` (nullable), `subtotal_amount`, `vat_rate` (`0`, `8`, `10`), `vat_amount`, `total_amount`, `status` (`DRAFT`, `ISSUED`, `CANCELLED`), `issued_at` (nullable), `created_by` (FK `users.id`, nullable), `created_at`.

## 5. Tính năng chi tiết

### A. Giao diện Khách hàng (Storefront)
1. **Trang chủ:**
   - Header: Logo, thanh tìm kiếm theo tên hoặc mã SKU, danh mục sản phẩm, Báo giá sỉ, Tra cứu bảo hành, Giỏ hàng (có badge số lượng), Tài khoản.
   - Hero Banner kỹ thuật + 4 cam kết (Hàng chính hãng CO/CQ, Xuất VAT đầy đủ, Giao nhanh công trình, Bảo hành điện tử).
   - Danh mục nổi bật, Sản phẩm bán chạy (thẻ sản phẩm hiển thị SKU + 1 dòng thông số tóm tắt), Banner nhà thầu, Logo thương hiệu đối tác.
2. **Danh sách sản phẩm & Bộ lọc thông số kỹ thuật:**
   - Lọc đa tiêu chí: Danh mục, Thương hiệu, Khoảng giá, và **Thông số kỹ thuật** (`Công suất`, `Điện áp`, `Dòng định mức`).
   - Sắp xếp (Mới nhất, Giá tăng/giảm) và phân trang.
3. **Chi tiết sản phẩm:**
   - Ảnh, mã SKU, thương hiệu, đơn vị tính, tồn kho, bảo hành, bảng **Thông số kỹ thuật** 2 cột.
   - Chọn số lượng, nút "Thêm vào giỏ", "Mua ngay", và "Yêu cầu giá sỉ cho mã này".
4. **Giỏ hàng & Thanh toán (Checkout):**
   - Cập nhật số lượng, xóa sản phẩm, tự động tính tiền.
   - **Chọn nhanh địa chỉ công trình:** Nếu đã đăng nhập, cho phép chọn từ Sổ địa chỉ (mặc định điền sẵn địa chỉ `is_default = true`), hoặc nhập địa chỉ mới và tích chọn "Lưu vào sổ địa chỉ".
   - **Tùy chọn xuất hóa đơn đỏ (VAT):** Checkbox "Xuất hóa đơn công ty (VAT)". Khi tích chọn -> mở form nhập `Tên công ty`, `Mã số thuế`, `Địa chỉ công ty`, `Email nhận hóa đơn` và tự động hiển thị tách dòng: **Tiền hàng + Thuế VAT (8% hoặc 10%) = Tổng thanh toán**.
   - 2 phương thức thanh toán: **COD** và **Chuyển khoản VietQR** (sinh mã QR động theo URL VietQR khớp tổng tiền sau thuế & mã đơn hàng).
   - Khi đặt hàng thành công (`@Transactional`): tự động trừ tồn kho, ghi `stock_movements` (`ORDER_DEDUCT`), tính `warranty_expire_date`, và tự động tạo bản ghi `invoices` trạng thái `DRAFT`.
5. **Yêu cầu báo giá sỉ & Tải bảng giá:**
   - Form gửi yêu cầu báo giá cho nhà thầu + nút tải bảng giá CSV danh mục sản phẩm hiện có.
6. **Tài khoản khách hàng, Sổ địa chỉ & Tra cứu bảo hành:**
   - **Đăng ký & Đăng nhập linh hoạt:** Đăng ký bằng **Email hoặc Số điện thoại** (hoặc cả hai). Ô đăng nhập chấp nhận cả `Email` hoặc `Số điện thoại`.
   - **Đổi mật khẩu:** Nhập mật khẩu cũ + mật khẩu mới.
   - **Quên mật khẩu:** Nhập Email hoặc SĐT -> sinh mã OTP 6 số lưu vào `password_reset_tokens` (môi trường dev in OTP ra console backend để dễ test) -> nhập OTP + mật khẩu mới để đặt lại.
   - **Sổ địa chỉ / Công trình:** CRUD nhiều địa chỉ giao hàng/công trình và chọn địa chỉ mặc định.
   - **Lịch sử đơn hàng & Tự hủy đơn:**
     - Xem danh sách đơn, trạng thái, và nút **Xem / In hóa đơn PDF** (khi hóa đơn đã `ISSUED`).
     - **Nút "Hủy đơn hàng" phía Khách hàng:** Chỉ hiển thị khi đơn đang ở trạng thái `PENDING`. Khách nhập lý do hủy -> hệ thống (`@Transactional`) chuyển đơn sang `CANCELLED`, **tự động hoàn lại tồn kho**, ghi `stock_movements` (`ORDER_CANCEL_RESTORE`) và hủy hóa đơn `DRAFT` liên quan.
   - **Tra cứu bảo hành (Public):** Nhập `Mã đơn hàng` hoặc `Số điện thoại` -> trả về danh sách sản phẩm đã mua, ngày mua và thời hạn bảo hành.

### B. Trang Quản trị, Kho & Hóa đơn (`/admin` — Role `ADMIN`)
1. **Tổng quan (Dashboard):** Doanh thu, tổng đơn hàng, tổng giá trị tồn kho (`cost_price * stock_quantity`), cảnh báo sản phẩm dưới định mức tồn (`stock_quantity <= min_stock_threshold`), yêu cầu báo giá mới, số hóa đơn chờ phát hành (`DRAFT`).
2. **Quản lý Sản phẩm:** CRUD sản phẩm, đơn vị tính, giá vốn, giá bán, thông số kỹ thuật (`product_specs`). Khuyến khích điều chỉnh tồn kho qua Phiếu nhập/xuất để giữ lịch sử minh bạch.
3. **Quản lý Đơn hàng:** Lọc theo trạng thái, xem chi tiết, cập nhật trạng thái đơn & thanh toán. Khi hủy đơn -> tự động hoàn kho (`ORDER_CANCEL_RESTORE`) và hủy hóa đơn liên quan.
4. **Quản lý Hóa đơn (`/admin/invoices`):**
   - Lọc theo trạng thái (`DRAFT`, `ISSUED`, `CANCELLED`), loại hóa đơn (`RETAIL`, `VAT_COMPANY`), khoảng ngày, tìm theo Số hóa đơn hoặc Mã số thuế.
   - Sửa thông tin xuất hóa đơn (MST, tên công ty, thuế suất VAT 8%/10%) khi hóa đơn còn ở trạng thái `DRAFT`.
   - Nút **Phát hành hóa đơn** (`DRAFT` -> `ISSUED`, ghi nhận `issued_at`) và **Hủy hóa đơn**.
   - **Xem trước & In / Xuất PDF hóa đơn:** Mẫu hóa đơn khổ A4 chuẩn (Logo & thông tin ElectroPro, Số hóa đơn, Ngày phát hành, Thông tin người mua & MST, Bảng chi tiết sản phẩm gồm ĐVT/SL/Đơn giá/Thành tiền, Cộng tiền hàng, Thuế suất & Tiền thuế VAT, Tổng cộng bằng số & đọc thành chữ Tiếng Việt, Khu vực chữ ký). Hỗ trợ in trực tiếp (`window.print()` với `@media print`) và lưu PDF.
5. **Quản lý Nhà cung cấp (`/admin/suppliers`):** CRUD nhà cung cấp, xem lịch sử phiếu nhập theo nhà cung cấp.
6. **Phiếu Nhập kho (`/admin/inventory/import`) & Phiếu Xuất kho (`/admin/inventory/export`):**
   - Lập phiếu nhiều dòng sản phẩm (`@Transactional`), tự động tăng/giảm `stock_quantity`, cập nhật `cost_price` (khi nhập), chặn xuất âm kho (`quantity <= stock_quantity`), và ghi log `stock_movements`.
7. **Lịch sử biến động tồn kho (`/admin/inventory/movements`):** Bảng thẻ kho lọc theo SKU/sản phẩm, loại biến động, khoảng ngày.
8. **Quản lý Yêu cầu báo giá (RFQ):** Xem và cập nhật trạng thái xử lý yêu cầu từ nhà thầu.

## 6. Dữ liệu mẫu (Seed Data)
Tự động khởi tạo khi chạy lần đầu:
- 2 tài khoản: Admin (`admin@electropro.vn` / `0901000001` / `Admin@123`), Customer (`khachhang@gmail.com` / `0912345678` / `User@123`).
- 2–3 địa chỉ công trình mẫu trong `user_addresses` cho tài khoản Customer.
- 5 danh mục, 5 thương hiệu (Panasonic, Schneider, Rạng Đông, Cadivi, Sino), 3 nhà cung cấp mẫu.
- **15 sản phẩm thiết bị điện dân dụng** đầy đủ SKU, đơn vị tính, giá vốn, giá bán, tồn kho, bảo hành và 4–6 thông số kỹ thuật mỗi sản phẩm.
- 2 phiếu nhập kho mẫu kèm `stock_movements`.
- 2 đơn hàng mẫu & 2 hóa đơn mẫu (1 hóa đơn bán lẻ `RETAIL` đã `ISSUED`, 1 hóa đơn `VAT_COMPANY` có MST đang ở trạng thái `DRAFT`).