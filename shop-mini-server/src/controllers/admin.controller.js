import * as Admin from "../models/admin.model.js";
import * as User from "../models/user.model.js";
import { HttpError } from "../utils/HttpError.js";

export async function getStats(req, res) {
  res.json(await Admin.getStats());
}

export async function getUsers(req, res) {
  res.json(await User.findAll());
}

export async function updateUserRole(req, res) {
  const { id } = req.valid.params;
  const { role } = req.valid.body;

  if (id === req.user.id) {
    throw new HttpError(400, "Không thể thay đổi vai trò của chính mình");
  }

  const user = await User.findById(id);
  if (!user) {
    throw new HttpError(404, "Không tìm thấy tài khoản");
  }

  res.json(await User.updateRole(id, role));
}

export async function deleteUser(req, res) {
  const { id } = req.valid.params;

  if (id === req.user.id) {
    throw new HttpError(400, "Không thể xóa tài khoản đang đăng nhập");
  }

  try {
    const deleted = await User.removeCustomer(id);
    if (!deleted) {
      throw new HttpError(404, "Không tìm thấy tài khoản");
    }
    res.status(204).end();
  } catch (error) {
    if (error.message === "ADMIN_DELETE_FORBIDDEN") {
      throw new HttpError(403, "Không được xóa tài khoản admin");
    }
    throw error;
  }
}
