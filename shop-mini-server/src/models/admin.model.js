import pool from "../config/db.js";

export async function getStats() {
  const [[products]] = await pool.query(
    "SELECT COUNT(*) AS count FROM products"
  );
  const [[orders]] = await pool.query(
    "SELECT COUNT(*) AS count FROM orders"
  );
  const [[users]] = await pool.query(
    "SELECT COUNT(*) AS count FROM users"
  );
  const [[revenue]] = await pool.query(
    `SELECT COALESCE(SUM(total), 0) AS total
     FROM orders
     WHERE status <> 'cancelled'`
  );

  return {
    products: Number(products.count),
    orders: Number(orders.count),
    users: Number(users.count),
    revenue: Number(revenue.total)
  };
}

export default { getStats };
