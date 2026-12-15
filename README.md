# ElectroPro

Website bán thiết bị điện dân dụng kèm trang quản trị bán hàng, kho và hóa đơn.

- **Backend:** Spring Boot 3, Java 17, Spring Security + JWT, SQL Server (`/backend`)
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS (`/frontend`)

## 1. Yêu cầu

- JDK 17 trở lên, Maven 3.6.3 trở lên
- Node.js 20 trở lên
- SQL Server, bật **TCP/IP cổng 1433** và chế độ đăng nhập **SQL Server Authentication** (Mixed Mode)

## 2. Cấu hình SQL Server

1. Mở *SQL Server Configuration Manager* → *Protocols for MSSQLSERVER* → bật **TCP/IP**, đặt *IPAll → TCP Port* là `1433`, rồi khởi động lại dịch vụ SQL Server.
2. Tạo database rỗng:

   ```sql
   CREATE DATABASE ElectroProDB;
   ```

3. Sửa tài khoản kết nối trong `backend/src/main/resources/application.properties`:

   ```properties
   spring.datasource.username=sa
   spring.datasource.password=mat-khau-cua-ban
   ```

Các bảng được tạo tự động ở lần chạy đầu. Nếu database chưa có dữ liệu, hệ thống sẽ tự nạp dữ liệu mẫu.

## 3. Chạy Backend

```bash
cd backend
mvn spring-boot:run
```

API chạy tại `http://localhost:8080`.

## 4. Chạy Frontend

```bash
cd frontend
npm install
npm run dev
```

Mở `http://localhost:5173`. Các request `/api` được Vite chuyển tiếp sang cổng 8080, nên cần chạy backend trước.

### Cấu hình VietQR

Sao chép `frontend/.env.example` thành `frontend/.env` và điền tài khoản nhận tiền, sau đó khởi động lại frontend:

```properties
VITE_BANK_ID=MB
VITE_BANK_ACCOUNT=so-tai-khoan
VITE_BANK_ACCOUNT_NAME=TEN CHU TAI KHOAN
```

Khi chưa điền số tài khoản, trang đặt hàng thành công sẽ không hiện mã QR. Ảnh QR do dịch vụ `img.vietqr.io` tạo, nên số tiền và mã đơn hàng được gửi tới dịch vụ này.

Thông tin công ty in trên hóa đơn (tên, MST, địa chỉ) là dữ liệu mẫu, sửa tại `frontend/src/config.ts`.

## 5. Tài khoản mẫu

| Vai trò | Đăng nhập | Mật khẩu |
|---|---|---|
| Quản trị | `admin@electropro.vn` hoặc `0901000001` | `Admin@123` |
| Khách hàng | `khachhang@gmail.com` hoặc `0912345678` | `User@123` |

Trang quản trị: `http://localhost:5173/admin`

## 6. Ghi chú sử dụng

- **Quên mật khẩu:** mã OTP được in ra console của backend, chưa gửi qua email hoặc SMS.
- **Tồn kho** chỉ thay đổi qua phiếu nhập, phiếu xuất, đặt hàng hoặc hủy đơn. Mọi thay đổi đều có trong Thẻ kho.
- **In hóa đơn:** bấm *In / Lưu PDF* rồi chọn *Save as PDF* trong hộp thoại in của trình duyệt.
- **Hóa đơn** là bản in nội bộ, chưa kết nối với cơ quan thuế hay nhà cung cấp hóa đơn điện tử.

## 7. Trước khi đưa lên môi trường thật

- Đổi `jwt.secret`, mật khẩu database và mật khẩu các tài khoản mẫu.
- Không để mật khẩu thật trong mã nguồn. Spring Boot đọc được biến môi trường `SPRING_DATASOURCE_PASSWORD` và `JWT_SECRET`.
- Thay phần in OTP ra console bằng dịch vụ gửi email hoặc SMS.

## 8. Build

```bash
cd backend && mvn clean package
cd frontend && npm run build
```
