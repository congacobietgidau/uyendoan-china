# Uyendoan China

Cửa hàng boots, quần áo và phụ kiện cho dancer. Khách xem danh mục và liên hệ đặt hàng qua Zalo hoặc Facebook. Trang quản trị dùng Supabase Auth, PostgreSQL và Storage.

## Xem thử trên máy

Cần Node.js 22 LTS trở lên và npm. Trong thư mục dự án, chạy:

```powershell
npm ci
npm run dev
```

Mở [trang chủ cục bộ](http://localhost:3000). Khi chưa cấu hình Supabase, chế độ phát triển hiển thị danh mục xem trước bằng ảnh có sẵn của shop. Mẫu xem trước không ghi vào cơ sở dữ liệu. Có thể đặt `CATALOG_DEMO=1` để bật rõ ràng cho môi trường xem thử.

## Kết nối Supabase

1. Xác nhận đúng dự án Supabase đang dùng và sao lưu cơ sở dữ liệu. Dùng một bản thử trước khi cập nhật môi trường đang phục vụ khách, vì migration thay các chính sách RLS của hai bảng danh mục.
2. Chạy [supabase/catalog.sql](supabase/catalog.sql) trong SQL Editor. Migration giữ sản phẩm và đường dẫn cũ, bổ sung trạng thái, thông số và quyền ghi. Nếu có slug trùng, giao dịch dừng và cần đối chiếu hai sản phẩm trước khi sửa đường dẫn.
3. Tạo hoặc xác nhận tài khoản email/mật khẩu trong **Authentication → Users**. Lấy UID của tài khoản được chỉ định quản trị rồi cấp quyền trong SQL Editor:

```sql
insert into public.catalog_admins (user_id)
values ('UID_CUA_TAI_KHOAN_QUAN_TRI')
on conflict do nothing;
```

4. Sao chép [.env.example](.env.example) thành `.env.local` và điền Project URL cùng Publishable Key. Với cấu hình cũ, `NEXT_PUBLIC_SUPABASE_ANON_KEY` cũng được hỗ trợ. Nhập cùng hai biến công khai ở môi trường hosting trước khi build. Để `CATALOG_DEMO` trống khi dùng dữ liệu thật.
5. Build, chạy và kiểm tra luồng xác thực, ảnh và giá trên môi trường đích.

```powershell
npm run lint
npm run build
npm run start
```

## Cập nhật giá và ảnh

- Nhập tên tiếng Việt, tên tiếng Anh và mã SKU trong form sản phẩm. Mã SKU xuất hiện trên thẻ sản phẩm và có thể dùng để tìm kiếm. Đường dẫn tự tạo theo tên khi thêm sản phẩm. Với sản phẩm đang có, bấm **Tạo từ tên** nếu muốn đổi đường dẫn.
- Vào `/admin/products` và đăng nhập. Tìm sản phẩm, chọn **Chỉnh sửa**, nhập giá nguyên theo đồng Việt Nam rồi bấm **Lưu sản phẩm**. Giá để trống hiển thị **Liên hệ báo giá**.
- Dùng **Thêm ảnh** để chọn nhiều ảnh cùng lúc, tối đa 12 ảnh, mỗi ảnh tối đa 15 MB. Các định dạng nhận là JPG, PNG, WebP và AVIF. Trình duyệt chuyển ảnh sang WebP trước khi tải. Chọn **Làm bìa** trên ảnh muốn hiển thị đầu tiên.
- Sản phẩm mới lưu dưới dạng bản nháp nếu chưa chọn **Hiển thị trên cửa hàng**. Bỏ chọn ô này để ẩn sản phẩm. Ảnh trong bucket được phục vụ bằng URL công khai. Sản phẩm đã ẩn biến mất khỏi danh mục, còn người có URL ảnh trực tiếp vẫn có thể mở ảnh.
- **Bỏ ảnh** gỡ liên kết khỏi sản phẩm khi lưu. File gốc trong Storage được giữ để tránh ảnh hưởng các đường dẫn đang được dùng ở nơi khác.
- Nếu báo bản ghi vừa thay đổi, mở lại sản phẩm để lấy phiên bản mới. Nếu hệ thống báo chưa xác nhận được kết quả lưu, kiểm tra danh sách trước khi thử lại.
