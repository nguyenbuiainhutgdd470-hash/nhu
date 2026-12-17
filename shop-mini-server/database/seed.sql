-- Lab 05 - Bước 1: dữ liệu mẫu cho ShopMini.
-- Chạy một lần sau schema.sql. Các lệnh INSERT không xóa dữ liệu hiện có;
-- nếu tên danh mục đã tồn tại, khóa UNIQUE sẽ báo lỗi thay vì ghi đè.
USE shopmini;

-- Bốn danh mục theo đúng thứ tự yêu cầu (id lần lượt là 1, 2, 3, 4
-- khi import vào bảng categories mới, chưa có dữ liệu).
INSERT INTO categories (name) VALUES
  ('Thời trang'),
  ('Điện tử'),
  ('Gia dụng'),
  ('Phụ kiện');

-- Sáu sản phẩm đầu giữ nguyên dữ liệu từ shop-mini-client/src/data/products.ts.
-- Các đường dẫn /images/... trỏ tới ảnh tĩnh public đang có trong Frontend.
-- Ví da nam dùng mô tả từ tài liệu Lab 05; không có ảnh được cung cấp.
-- Năm dòng cuối được bổ sung để đủ 12 sản phẩm, không phải dữ liệu xác nhận
-- từ gói chính thức của giảng viên (gói lab5-shopmini-server.zip không có trong workspace).
INSERT INTO products (name, price, image_url, description, stock, category_id) VALUES
  ('Áo thun basic', 150000, '/images/AoThun.jpg', 'Áo thun cotton 100%, form regular, thấm hút mồ hôi tốt.', 12, 1),
  ('Quần jean slim', 420000, '/images/Quan%20Jean.jpg', 'Quần jean co giãn nhẹ, ống đứng ôm vừa.', 5, 1),
  ('Tai nghe Bluetooth', 690000, '/images/Tai%20nghe.jpg', 'Tai nghe không dây, pin 20 giờ, kết nối Bluetooth 5.3.', 0, 2),
  ('Bình giữ nhiệt 500ml', 185000, '/images/Binhnuoc.jpg', 'Bình inox 2 lớp, giữ nóng 12 giờ, giữ lạnh 24 giờ.', 20, 3),
  ('Balo laptop 15 inch', 550000, '/images/Balo.jpg', 'Balo chống sốc cho laptop đến 15,6 inch, nhiều ngăn.', 8, 4),
  ('Chuột không dây', 245000, '/images/Chuot.jpg', 'Chuột không dây 2.4 GHz, pin AA dùng khoảng 12 tháng.', 15, 2),
  ('Ví da nam', 280000, '/images/Vi-da-nam.png', 'Ví da bò thật, nhiều ngăn đựng thẻ', 9, 4),
  ('Áo sơ mi Oxford', 390000, '/images/Ao-so-mi-Oxford.png', 'Áo sơ mi Oxford mặc hằng ngày, chất vải thoáng và dễ phối đồ.', 10, 1),
  ('Đầm suông linen', 480000, '/images/Dam-suong-linen.png', 'Đầm suông chất linen nhẹ, phù hợp mặc trong thời tiết ấm.', 7, 1),
  ('Bàn phím cơ', 890000, '/images/Ban-phim-co.png', 'Bàn phím cơ có dây, bố cục gọn cho nhu cầu học tập và làm việc.', 6, 2),
  ('Đèn bàn LED', 320000, '/images/Den-ban-LED.png', 'Đèn bàn LED tiết kiệm điện, có thể điều chỉnh góc chiếu.', 11, 3),
  ('Ốp lưng điện thoại', 120000, '/images/Op-lung-dien-thoai.png', 'Ốp lưng bảo vệ điện thoại, thiết kế mỏng và nhẹ.', 25, 4);
