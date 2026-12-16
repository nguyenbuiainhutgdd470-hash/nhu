import pool from "../config/db.js";

const SELECT_PRODUCT = `
  SELECT
    p.id,
    p.name,
    p.price,
    p.image_url AS image,
    p.description,
    p.stock,
    p.category_id AS categoryId,
    c.name AS category
  FROM products AS p
  JOIN categories AS c ON c.id = p.category_id
`;

const ORDER_BY = {
  newest: "p.id DESC",
  price_asc: "p.price ASC",
  price_desc: "p.price DESC"
};

export async function findAll(options = {}) {
  const page = Number.parseInt(options.page, 10) > 0
    ? Number.parseInt(options.page, 10)
    : 1;
  const limit = Number.parseInt(options.limit, 10) > 0
    ? Number.parseInt(options.limit, 10)
    : 12;
  const keyword = typeof options.keyword === "string"
    ? options.keyword.trim()
    : "";
  const categoryId = options.categoryId !== undefined
    && options.categoryId !== null
    && options.categoryId !== ""
    ? Number(options.categoryId)
    : null;
  const sort = Object.prototype.hasOwnProperty.call(ORDER_BY, options.sort)
    ? options.sort
    : "newest";

  const conditions = [];
  const whereParams = [];

  if (keyword) {
    conditions.push("p.name LIKE ?");
    whereParams.push(`%${keyword}%`);
  }

  if (categoryId !== null && Number.isInteger(categoryId)) {
    conditions.push("p.category_id = ?");
    whereParams.push(categoryId);
  }

  const whereClause = conditions.length > 0
    ? `WHERE ${conditions.join(" AND ")}`
    : "";
  const offset = (page - 1) * limit;

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM products AS p
     JOIN categories AS c ON c.id = p.category_id
     ${whereClause}`,
    whereParams
  );
  const total = Number(countRows[0].total);

  const [items] = await pool.query(
    `${SELECT_PRODUCT}
     ${whereClause}
     ORDER BY ${ORDER_BY[sort]}
     LIMIT ? OFFSET ?`,
    [...whereParams, limit, offset]
  );
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    items,
    total,
    page,
    totalPages
  };
}

export async function findById(id) {
  const [rows] = await pool.query(
    `${SELECT_PRODUCT}
     WHERE p.id = ?`,
    [id]
  );

  return rows[0];
}

export async function create(data) {
  const [result] = await pool.query(
    `INSERT INTO products
      (name, price, image_url, description, stock, category_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      data.name,
      data.price,
      data.image_url ?? data.image ?? null,
      data.description ?? null,
      data.stock,
      data.categoryId ?? data.category_id
    ]
  );

  return findById(result.insertId);
}

export async function update(id, data) {
  const [result] = await pool.query(
    `UPDATE products
     SET name = ?, price = ?, image_url = ?, description = ?,
         stock = ?, category_id = ?
     WHERE id = ?`,
    [
      data.name,
      data.price,
      data.image_url ?? data.image ?? null,
      data.description ?? null,
      data.stock,
      data.categoryId ?? data.category_id,
      id
    ]
  );

  if (result.affectedRows === 0) {
    return undefined;
  }

  return findById(id);
}

export async function remove(id) {
  const [result] = await pool.query(
    "DELETE FROM products WHERE id = ?",
    [id]
  );

  return result.affectedRows > 0;
}

export default {
  findAll,
  findById,
  create,
  update,
  remove
};
