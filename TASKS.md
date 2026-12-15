# TASKS.md — Lộ trình triển khai ElectroPro

> Quy tắc: Hoàn thành xong từng Phase, chạy build/compile (`mvn compile` / `npm run build`) không lỗi rồi mới chuyển sang Phase tiếp theo. Đánh dấu `[x]` sau khi xong mỗi mục.

## Phase 1: Khởi tạo dự án & Cấu hình Database
- [x] Khởi tạo `/backend` (Spring Boot 3, Maven, Java 17) với Web, Data JPA, Security, Validation, MS SQL Server Driver, Lombok, JJWT.
- [x] Cấu hình `application.properties` kết nối SQL Server và cấu hình CORS cho `http://localhost:5173`.
- [x] Khởi tạo `/frontend` (Vite + React + TypeScript + Tailwind CSS + React Router + Axios + Lucide React).
- [x] Thiết lập cấu trúc thư mục chuẩn ở cả `/backend` và `/frontend`.

## Phase 2: Database Entities, Repositories & Seed Data
- [x] Tạo Entities & Repositories người dùng & bán hàng: `User` (cho phép `email` hoặc `phone`, validate có ít nhất 1 trong 2), `UserAddress`, `PasswordResetToken`, `Category`, `Brand`, `Product`, `ProductSpec`, `Order`, `OrderItem`, `QuoteRequest`.
- [x] Tạo Entities & Repositories quản lý kho: `Supplier`, `InventoryReceipt`, `InventoryReceiptItem`, `StockMovement`.
- [x] Tạo Entity & Repository hóa đơn: `Invoice`.
- [x] Viết `DataInitializer` seed 2 tài khoản, 2–3 địa chỉ công trình mẫu, 5 danh mục, 5 thương hiệu, 3 nhà cung cấp, 15 sản phẩm đầy đủ thông số, 2 phiếu nhập kho mẫu kèm `stock_movements`, và 2 đơn hàng kèm 2 hóa đơn mẫu (`RETAIL` + `VAT_COMPANY`).
- [x] Chạy thử backend xác nhận kết nối SQL Server và tạo bảng thành công.

## Phase 3: Backend Security & Core REST APIs (Tài khoản & Bán hàng)
- [x] Cài đặt Spring Security + JWT: Đăng ký & Đăng nhập linh hoạt bằng `email` hoặc `phone`, phân quyền `CUSTOMER` / `ADMIN`.
- [x] API Đổi mật khẩu (`/api/auth/change-password`) và Quên mật khẩu (`/api/auth/forgot-password`, `/api/auth/reset-password` dùng OTP 6 số, log OTP ra console ở môi trường dev).
- [x] API Sổ địa chỉ / Công trình (`/api/user/addresses`): CRUD địa chỉ và đặt địa chỉ mặc định.
- [x] API Sản phẩm: lọc động (JPA Specification theo danh mục, hãng, giá, `product_specs`), tìm theo tên/SKU, xem chi tiết.
- [x] API Đơn hàng:
  - Tạo đơn (`@Transactional`): tính tách tiền hàng & thuế VAT, trừ tồn kho + ghi `StockMovement` (`ORDER_DEDUCT`), tự tạo `Invoice` trạng thái `DRAFT`.
  - Khách hàng tự hủy đơn (`/api/orders/{id}/cancel`): kiểm tra đúng chủ đơn và trạng thái `PENDING` -> hoàn kho + ghi `ORDER_CANCEL_RESTORE` + hủy `Invoice` liên quan.
  - Xem lịch sử đơn của khách hàng.
- [x] API Tra cứu bảo hành (public theo `order_code` hoặc `phone`) và API Báo giá sỉ + xuất bảng giá CSV.

## Phase 4: Backend REST APIs — Quản lý Kho & Quản lý Hóa đơn
- [x] API Nhà cung cấp (`/api/admin/suppliers`): CRUD + xem lịch sử phiếu nhập theo nhà cung cấp.
- [x] API Phiếu Nhập kho (`/api/admin/inventory/import`) & Phiếu Xuất kho (`/api/admin/inventory/export`): xử lý `@Transactional`, cập nhật tồn kho & giá vốn, chặn xuất âm kho, ghi `StockMovement`.
- [x] API Lịch sử biến động tồn kho (`/api/admin/inventory/movements`): phân trang, lọc theo SKU, loại biến động, khoảng ngày.
- [x] API Quản lý Hóa đơn (`/api/admin/invoices` & `/api/invoices/{orderId}`): lọc theo trạng thái/loại/MST, sửa thông tin VAT khi `DRAFT`, phát hành (`ISSUED`), hủy (`CANCELLED`), và lấy dữ liệu chi tiết hóa đơn để in/xuất PDF.
- [x] API Admin Dashboard: thống kê doanh thu, đơn hàng, tổng giá trị tồn kho, cảnh báo sản phẩm dưới định mức tồn, báo giá mới, hóa đơn chờ phát hành.

## Phase 5: Frontend — Giao diện Khách hàng (Storefront)
- [x] Layout chung (Header, Mega-menu danh mục, Search bar, Footer kỹ thuật) với tông Xanh dương - Xám - Trắng.
- [x] `AuthContext` và `CartContext` (lưu `localStorage`).
- [x] Form Đăng ký / Đăng nhập hỗ trợ Email hoặc SĐT, và màn hình **Quên mật khẩu** (nhập Email/SĐT -> nhập OTP -> đặt mật khẩu mới).
- [x] Trang Chủ, Trang Danh sách sản phẩm (Sidebar lọc thông số kỹ thuật), Trang Chi tiết sản phẩm (bảng thông số 2 cột).
- [x] Trang Giỏ hàng & Thanh toán: chọn nhanh từ Sổ địa chỉ công trình, chọn COD / VietQR động, và checkbox **Xuất hóa đơn VAT công ty** (nhập MST, tách tiền hàng + VAT + tổng cộng).
- [x] Trang Hồ sơ khách hàng với 4 tab: **Thông tin cá nhân**, **Đổi mật khẩu**, **Sổ địa chỉ / Công trình**, và **Lịch sử đơn hàng** (có nút **Hủy đơn** khi `PENDING` và nút **Xem / In hóa đơn PDF** khi hóa đơn đã `ISSUED`).
- [x] Trang Yêu cầu báo giá sỉ (+ tải CSV) và Trang Tra cứu bảo hành.

## Phase 6: Frontend — Trang Quản trị, Kho & Hóa đơn (`/admin`)
- [x] `AdminLayout` (Sidebar chia 4 nhóm: Tổng quan, Bán hàng, Hóa đơn, Kho hàng) và `ProtectedRoute` kiểm tra quyền `ADMIN`.
- [x] Trang Dashboard thống kê (doanh thu, giá trị tồn kho, cảnh báo sắp hết hàng, hóa đơn chờ phát hành).
- [x] Trang Quản lý Sản phẩm (CRUD + thông số kỹ thuật), Quản lý Đơn hàng, Quản lý Báo giá sỉ.
- [x] Trang Quản lý Hóa đơn (`/admin/invoices`): lọc/tìm theo số hóa đơn & MST, sửa thông tin VAT khi `DRAFT`, nút Phát hành / Hủy hóa đơn.
- [x] Component **InvoicePreviewModal / PrintPage**: hiển thị mẫu hóa đơn A4 chuẩn (có hàm đọc số tiền thành chữ Tiếng Việt), hỗ trợ `@media print` để In trực tiếp hoặc lưu PDF.
- [x] Trang Quản lý Nhà cung cấp, Phiếu Nhập kho, Phiếu Xuất kho, và Lịch sử biến động tồn kho (Thẻ kho).

## Phase 7: Kiểm thử & Hoàn thiện
- [x] Kiểm thử luồng khép kín: Đăng ký bằng SĐT -> Thêm địa chỉ công trình -> Nhập kho -> Đặt đơn chọn xuất VAT -> Kiểm tra tồn kho & Stock Log -> Thử khách tự hủy đơn `PENDING` kiểm tra hoàn kho & hủy hóa đơn -> Đặt lại đơn, Admin duyệt & Phát hành hóa đơn -> Xem trước & In hóa đơn PDF.
- [x] Viết `README.md` hướng dẫn cấu hình SQL Server, chạy Backend và chạy Frontend.