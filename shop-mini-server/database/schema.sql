-- Lab 05 - Bước 1: tạo cấu trúc cơ sở dữ liệu ShopMini.
-- CREATE DATABASE IF NOT EXISTS không xóa hoặc ghi đè cơ sở dữ liệu đã có.
CREATE DATABASE IF NOT EXISTS shopmini
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE shopmini;

-- Danh mục sản phẩm; id là khóa chính được tự động tăng.
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sản phẩm thuộc một danh mục; category_id là khóa ngoại đến categories.
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  price INT UNSIGNED NOT NULL,
  image_url VARCHAR(500),
  description TEXT,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  category_id INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tài khoản khách hàng/quản trị viên; email là duy nhất.
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Đơn hàng có thể gắn với tài khoản hoặc là đơn khách vãng lai.
-- user_id cho phép NULL để lưu đơn không cần tài khoản.
CREATE TABLE IF NOT EXISTS `orders` (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  customer_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address VARCHAR(255) NOT NULL,
  shipping_method ENUM('standard', 'express') NOT NULL DEFAULT 'standard',
  shipping_fee INT UNSIGNED NOT NULL DEFAULT 0,
  payment_method ENUM('cod', 'bank-transfer', 'qr') NOT NULL DEFAULT 'cod',
  total INT UNSIGNED NOT NULL,
  status ENUM('pending', 'confirmed', 'shipping', 'done', 'cancelled')
    NOT NULL DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Chi tiết từng sản phẩm trong đơn hàng.
-- Xóa đơn hàng sẽ xóa các dòng chi tiết liên quan; sản phẩm được tham chiếu
-- để bảo đảm product_id luôn tồn tại.
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  unit_price INT UNSIGNED NOT NULL,
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id) REFERENCES `orders`(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product
    FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
