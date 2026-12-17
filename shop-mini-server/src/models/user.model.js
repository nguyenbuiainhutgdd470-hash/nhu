import pool from "../config/db.js";

const PUBLIC_FIELDS =
  "id, full_name AS fullName, email, role, created_at AS createdAt";

export async function findByEmail(email) {
  const [rows] = await pool.query(
    `SELECT ${PUBLIC_FIELDS}, password_hash AS passwordHash
     FROM users WHERE email = ?`,
    [email]
  );
  return rows[0];
}

export async function findById(id) {
  const [rows] = await pool.query(
    `SELECT ${PUBLIC_FIELDS} FROM users WHERE id = ?`,
    [id]
  );
  return rows[0];
}

export async function create({
  fullName,
  email,
  passwordHash,
  role = "customer"
}) {
  const [result] = await pool.query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES (?, ?, ?, ?)`,
    [fullName, email, passwordHash, role]
  );
  return findById(result.insertId);
}

export async function findAll() {
  const [rows] = await pool.query(
    `SELECT ${PUBLIC_FIELDS}
     FROM users
     ORDER BY created_at DESC, id DESC`
  );
  return rows;
}

export async function updateRole(id, role) {
  await pool.query("UPDATE users SET role = ? WHERE id = ?", [role, id]);
  return findById(id);
}

export async function removeCustomer(id) {
  const conn = await pool.getConnection();
  let transactionStarted = false;

  try {
    await conn.beginTransaction();
    transactionStarted = true;

    const [users] = await conn.query(
      "SELECT id, role FROM users WHERE id = ? FOR UPDATE",
      [id]
    );
    const user = users[0];

    if (!user) {
      return false;
    }
    if (user.role === "admin") {
      throw new Error("ADMIN_DELETE_FORBIDDEN");
    }

    await conn.query(
      "UPDATE orders SET user_id = NULL WHERE user_id = ?",
      [id]
    );
    await conn.query("DELETE FROM users WHERE id = ?", [id]);
    await conn.commit();
    return true;
  } catch (error) {
    if (transactionStarted) {
      await conn.rollback();
    }
    throw error;
  } finally {
    conn.release();
  }
}

export default {
  findByEmail,
  findById,
  create,
  findAll,
  updateRole,
  removeCustomer
};
