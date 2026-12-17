import { useEffect, useState } from "react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import { api, getErrorMessage } from "../../services/api";

type AdminUser = {
  id: number;
  fullName: string;
  email: string;
  role: "customer" | "admin";
  createdAt: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    const response = await api.get<AdminUser[]>("/admin/users");
    setUsers(response.data);
  };

  useEffect(() => {
    load().catch((loadError) => setError(getErrorMessage(loadError)));
  }, []);

  const changeRole = async (id: number, role: "customer" | "admin") => {
    setError("");
    setMessage("");
    try {
      await api.patch(`/admin/users/${id}/role`, { role });
      setMessage("Đã cập nhật vai trò tài khoản");
      await load();
    } catch (updateError) {
      setError(getErrorMessage(updateError));
    }
  };

  const deleteUser = async (user: AdminUser) => {
    if (user.role === "admin") {
      setError("Không được xóa tài khoản admin");
      return;
    }
    if (!confirm(`Xóa tài khoản khách hàng "${user.fullName}"?`)) return;

    setError("");
    setMessage("");
    try {
      await api.delete(`/admin/users/${user.id}`);
      setMessage("Đã xóa tài khoản khách hàng");
      await load();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <div className="admin-page-heading">
          <div>
            <span className="admin-kicker">PHÂN QUYỀN</span>
            <h1>Quản lý tài khoản</h1>
            <p>Quản lý vai trò khách hàng và quản trị viên.</p>
          </div>
        </div>
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
        <div className="admin-table-wrap admin-panel">
          <table className="cart-table admin-product-table">
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Vai trò</th>
                <th>Ngày tạo</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.fullName}</td>
                  <td>{user.email}</td>
                  <td>
                    <select
                      value={user.role}
                      onChange={(event) =>
                        changeRole(
                          user.id,
                          event.target.value as "customer" | "admin",
                        )
                      }
                    >
                      <option value="customer">Khách hàng</option>
                      <option value="admin">Quản trị viên</option>
                    </select>
                  </td>
                  <td>{new Date(user.createdAt).toLocaleString("vi-VN")}</td>
                  <td>
                    {user.role === "customer" ? (
                      <button
                        type="button"
                        className="admin-delete-button"
                        onClick={() => deleteUser(user)}
                      >
                        Xóa tài khoản
                      </button>
                    ) : (
                      <span className="admin-protected-label">Được khóa</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
