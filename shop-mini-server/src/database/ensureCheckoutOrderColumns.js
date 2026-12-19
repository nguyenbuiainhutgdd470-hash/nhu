import pool from "../config/db.js";

const ORDER_COLUMNS = {
  shipping_method: "ENUM('standard', 'express') NOT NULL DEFAULT 'standard'",
  shipping_fee: "INT UNSIGNED NOT NULL DEFAULT 0",
  payment_method: "ENUM('cod', 'bank-transfer', 'qr') NOT NULL DEFAULT 'cod'"
};

export async function ensureCheckoutOrderColumns() {
  const [rows] = await pool.query(
    `SELECT COLUMN_NAME AS columnName
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'orders'
       AND COLUMN_NAME IN (?, ?, ?)`,
    Object.keys(ORDER_COLUMNS)
  );
  const existingColumns = new Set(rows.map((row) => row.columnName));
  const missingColumns = Object.entries(ORDER_COLUMNS)
    .filter(([name]) => !existingColumns.has(name));

  for (const [name, definition] of missingColumns) {
    await pool.query(
      `ALTER TABLE \`orders\` ADD COLUMN \`${name}\` ${definition}`
    );
  }

  if (missingColumns.length > 0) {
    console.log("Đã bổ sung thông tin vận chuyển và thanh toán cho đơn hàng.");
  }
}
