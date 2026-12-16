# Đạt Store — REST API

Tài liệu phân biệt API đã có trong Backend Lab 05 với API mới dừng ở mức thiết kế. Các API hiện có dùng dữ liệu tạm trong bộ nhớ; chúng chưa kết nối MySQL và chưa có middleware xác thực/phân quyền.

| STT | Nhóm chức năng | HTTP Method | Endpoint | Mô tả | Request body / query | HTTP status | Quyền truy cập dự kiến | Trạng thái |
|---:|---|---|---|---|---|---|---|---|
| 1 | Hệ thống | GET | `/api/health` | Kiểm tra API đang hoạt động | Không có | 200 | Công khai | Đã triển khai |
| 2 | Sản phẩm | GET | `/api/products` | Lấy danh sách; có thể tìm theo tên và lọc danh mục | Query tùy chọn: `keyword`, `category` | 200 | Công khai | Đã triển khai |
| 3 | Sản phẩm | GET | `/api/products/:id` | Lấy chi tiết sản phẩm | Path: `id` | 200, 404 | Công khai | Đã triển khai |
| 4 | Sản phẩm | POST | `/api/products` | Thêm sản phẩm vào dữ liệu tạm | JSON: `name`, `price`, `category`; `stock` tùy chọn | 201, 400 | Admin (hiện chưa có xác thực) | Đã triển khai |
| 5 | Sản phẩm | PUT | `/api/products/:id` | Cập nhật thông tin sản phẩm; dữ liệu gửi lên được gộp với dữ liệu hiện tại và kiểm tra hợp lệ | Path: `id`; JSON có thể gồm `name`, `price`, `category`, `stock` | 200, 400, 404 | Admin (hiện chưa có xác thực) | Đã triển khai |
| 6 | Sản phẩm | PATCH | `/api/products/:id/stock` | Cập nhật riêng tồn kho | Path: `id`; JSON: `stock` là số nguyên không âm | 200, 400, 404 | Admin (hiện chưa có xác thực) | Đã triển khai |
| 7 | Sản phẩm | DELETE | `/api/products/:id` | Xóa sản phẩm khỏi dữ liệu tạm | Path: `id` | 204, 404 | Admin (hiện chưa có xác thực) | Đã triển khai |
| 8 | Danh mục | GET | `/api/categories` | Lấy tên danh mục không trùng, suy ra từ danh sách sản phẩm | Không có | 200 | Công khai | Đã triển khai |
| 9 | Danh mục | POST | `/api/categories` | Tạo danh mục mới | JSON dự kiến: `name` | 201, 400, 409 | Admin | Dự kiến |
| 10 | Danh mục | PUT | `/api/categories/:id` | Cập nhật tên danh mục | Path: `id`; JSON dự kiến: `name` | 200, 400, 404, 409 | Admin | Dự kiến |
| 11 | Danh mục | DELETE | `/api/categories/:id` | Xóa danh mục | Path: `id` | 204, 404, 409 | Admin | Dự kiến |
| 12 | Tài khoản | POST | `/api/auth/register` | Đăng ký tài khoản khách hàng | JSON dự kiến: `full_name`, `email`, `password` | 201, 400, 409 | Công khai | Dự kiến |
| 13 | Tài khoản | POST | `/api/auth/login` | Đăng nhập và nhận thông tin xác thực | JSON dự kiến: `email`, `password` | 200, 400, 401 | Công khai | Dự kiến |
| 14 | Tài khoản | GET | `/api/users/me` | Xem hồ sơ tài khoản đang đăng nhập | Header xác thực dự kiến | 200, 401 | Khách hàng/Admin đã đăng nhập | Dự kiến |
| 15 | Đơn hàng | POST | `/api/orders` | Tạo đơn hàng; cho phép khách chưa đăng nhập theo thiết kế `orders.user_id` nullable | JSON dự kiến: `customer_name`, `phone`, `address`, `items` gồm `product_id`, `quantity`; `user_id` tùy chọn | 201, 400, 409 | Khách hàng hoặc khách vãng lai | Dự kiến |
| 16 | Đơn hàng | GET | `/api/orders` | Xem lịch sử đơn hàng của tài khoản | Header xác thực dự kiến | 200, 401 | Khách hàng đã đăng nhập | Dự kiến |
| 17 | Đơn hàng | GET | `/api/orders/:id` | Xem chi tiết một đơn hàng | Path: `id` | 200, 401, 403, 404 | Chủ đơn hàng/Admin | Dự kiến |
| 18 | Đơn hàng | PATCH | `/api/orders/:id/status` | Cập nhật trạng thái đơn hàng | Path: `id`; JSON dự kiến: `status` | 200, 400, 403, 404 | Admin | Dự kiến |
| 19 | Đơn hàng | PATCH | `/api/orders/:id/cancel` | Hủy đơn hàng nếu còn đủ điều kiện | Path: `id` | 200, 400, 403, 404 | Chủ đơn hàng/Admin | Dự kiến |

## Ghi chú phạm vi

- “Đã triển khai” chỉ áp dụng cho các route đang được đăng ký trong Express và đã được kiểm tra bằng REST Client/HTTP trong Lab 05 và BTVN 1–3.
- Các API “Dự kiến” chỉ phục vụ thiết kế; chưa có route/controller và chưa được kết nối cơ sở dữ liệu.
- Frontend hiện lấy dữ liệu sản phẩm từ tệp JSON tĩnh; giỏ hàng và lịch sử đơn hàng được lưu ở trình duyệt. Frontend chưa gọi các API Backend này.
- API sản phẩm hiện dùng `category` dạng tên danh mục trong bộ nhớ; schema MySQL dùng `category_id`. Việc tích hợp và ánh xạ sang MySQL thuộc Lab 06.
- Các status code, quyền truy cập và request body của API “Dự kiến” là đề xuất thiết kế, chưa phải hành vi đã triển khai.
