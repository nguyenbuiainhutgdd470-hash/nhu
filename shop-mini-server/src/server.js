import app from "./app.js";
import pool from "./config/db.js";
import { ensureCheckoutOrderColumns } from "./database/ensureCheckoutOrderColumns.js";

const PORT = process.env.PORT || 4000;

try {
  await pool.query("SELECT 1");
  console.log("Đã kết nối MySQL: shopmini");
  await ensureCheckoutOrderColumns();

  app.listen(PORT, () => {
    console.log(
      `ShopMini API đang chạy tại http://localhost:${PORT}`
    );
  });
} catch (error) {
  console.error("Không thể khởi động ShopMini API:", error);
  process.exit(1);
}
