import pool from "../config/db.js";

export async function findAll() {
  const [rows] = await pool.query(
    `SELECT
       c.id,
       c.name,
       COUNT(p.id) AS productCount
     FROM categories AS c
     LEFT JOIN products AS p ON p.category_id = c.id
     GROUP BY c.id, c.name
     ORDER BY c.name`
  );

  return rows.map((category) => ({
    ...category,
    productCount: Number(category.productCount)
  }));
}

export default {
  findAll
};
