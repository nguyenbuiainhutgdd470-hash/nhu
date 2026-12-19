import pool from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";

const SELECT_ORDER = `
  SELECT id,
         user_id AS userId,
         customer_name AS customerName,
         phone,
         address,
         shipping_method AS shippingMethod,
         shipping_fee AS shippingFee,
         payment_method AS paymentMethod,
         total,
         status,
         created_at AS createdAt
  FROM orders
`;

export async function findAll(status) {
  const [orders] = status === undefined
    ? await pool.query(
      `${SELECT_ORDER}
       ORDER BY created_at DESC, id DESC`
    )
    : await pool.query(
      `${SELECT_ORDER}
       WHERE status = ?
       ORDER BY created_at DESC, id DESC`,
      [status]
    );

  return orders;
}

export async function findById(id) {
  const [orders] = await pool.query(
    `SELECT id,
            user_id AS userId,
            customer_name AS customerName,
            phone,
            address,
            shipping_method AS shippingMethod,
            shipping_fee AS shippingFee,
            payment_method AS paymentMethod,
            total,
            status,
            created_at AS createdAt
     FROM orders
     WHERE id = ?`,
    [id]
  );
  const order = orders[0];

  if (!order) {
    return undefined;
  }

  const [items] = await pool.query(
    `SELECT oi.product_id AS productId,
            p.name,
            oi.quantity,
            oi.unit_price AS unitPrice
     FROM order_items AS oi
     JOIN products AS p ON p.id = oi.product_id
     WHERE oi.order_id = ?`,
    [id]
  );

  return {
    ...order,
    items
  };
}

export async function findByUser(userId) {
  const [rows] = await pool.query(
    `SELECT id, total, status, created_at AS createdAt
     FROM orders
     WHERE user_id = ?
     ORDER BY id DESC`,
    [userId]
  );
  return rows;
}

export async function updateStatus(id, status) {
  const conn = await pool.getConnection();
  let transactionStarted = false;
  let committed = false;

  try {
    await conn.beginTransaction();
    transactionStarted = true;

    const [orders] = await conn.query(
      "SELECT id, status FROM orders WHERE id = ? FOR UPDATE",
      [id]
    );
    const order = orders[0];

    if (!order) {
      throw new HttpError(404, "Không tìm thấy đơn hàng");
    }

    if (order.status === "cancelled" && status !== "cancelled") {
      throw new HttpError(
        409,
        "Đơn hàng đã hủy không thể chuyển về trạng thái hoạt động."
      );
    }

    if (status === "cancelled" && order.status === "done") {
      throw new HttpError(
        409,
        "Không thể hủy đơn hàng đã hoàn thành."
      );
    }

    if (order.status !== status) {
      if (status === "cancelled") {
        const [items] = await conn.query(
          `SELECT product_id AS productId, quantity
           FROM order_items
           WHERE order_id = ?`,
          [id]
        );

        for (const item of items) {
          await conn.query(
            `UPDATE products
             SET stock = stock + ?
             WHERE id = ?`,
            [item.quantity, item.productId]
          );
        }
      }

      await conn.query(
        "UPDATE orders SET status = ? WHERE id = ?",
        [status, id]
      );
    }

    await conn.commit();
    committed = true;
  } catch (error) {
    if (transactionStarted && !committed) {
      try {
        await conn.rollback();
      } catch (rollbackError) {
        console.error("Không thể rollback transaction cập nhật trạng thái:", rollbackError);
      }
    }

    throw error;
  } finally {
    conn.release();
  }

  return findById(id);
}

export async function create({
  customerName,
  phone,
  address,
  shippingMethod = "standard",
  paymentMethod = "cod",
  items,
  userId = null
}) {
  const conn = await pool.getConnection();
  let transactionStarted = false;
  let committed = false;
  let orderId;

  try {
    await conn.beginTransaction();
    transactionStarted = true;

    let subtotal = 0;
    const lines = [];
    const quantitiesByProduct = new Map();
    const shippingFee = shippingMethod === "express" ? 50000 : 150000;

    for (const item of items) {
      quantitiesByProduct.set(
        item.productId,
        (quantitiesByProduct.get(item.productId) || 0) + item.quantity
      );
    }

    const quantities = [...quantitiesByProduct.entries()]
      .sort(([firstId], [secondId]) => firstId - secondId);

    for (const [productId, quantity] of quantities) {
      const [products] = await conn.query(
        `SELECT id, name, price, stock
         FROM products
         WHERE id = ?
         FOR UPDATE`,
        [productId]
      );
      const product = products[0];

      if (!product) {
        throw new HttpError(400, `Sản phẩm #${productId} không tồn tại.`);
      }

      if (product.stock < quantity) {
        throw new HttpError(
          409,
          `Sản phẩm "${product.name}" chỉ còn ${product.stock} sản phẩm trong kho.`
        );
      }

      subtotal += product.price * quantity;
      lines.push({
        productId: product.id,
        quantity,
        unitPrice: product.price
      });
    }

    const [orderResult] = await conn.query(
      `INSERT INTO orders
        (
          user_id,
          customer_name,
          phone,
          address,
          shipping_method,
          shipping_fee,
          payment_method,
          total
        )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        customerName,
        phone,
        address,
        shippingMethod,
        shippingFee,
        paymentMethod,
        subtotal + shippingFee
      ]
    );
    orderId = orderResult.insertId;

    for (const line of lines) {
      await conn.query(
        `INSERT INTO order_items
          (order_id, product_id, quantity, unit_price)
         VALUES (?, ?, ?, ?)`,
        [orderId, line.productId, line.quantity, line.unitPrice]
      );

      await conn.query(
        `UPDATE products
         SET stock = stock - ?
         WHERE id = ?`,
        [line.quantity, line.productId]
      );
    }

    await conn.commit();
    committed = true;
  } catch (error) {
    if (transactionStarted && !committed) {
      try {
        await conn.rollback();
      } catch (rollbackError) {
        console.error("Không thể rollback transaction đặt hàng:", rollbackError);
      }
    }

    throw error;
  } finally {
    conn.release();
  }

  return findById(orderId);
}

export default {
  findAll,
  findByUser,
  updateStatus,
  create,
  findById
};
