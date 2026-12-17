import { NavLink } from "react-router";
import { useAuth } from "../../hooks/useAuth";

export default function AdminSidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <span aria-hidden="true">✦</span>
        <div>
          <strong>Admin ShopMini</strong>
          <small>Bảng điều khiển</small>
        </div>
      </div>
      <nav aria-label="Menu quản trị">
        <NavLink to="/admin" end>
          <span aria-hidden="true">⌂</span>
          Tổng quan
        </NavLink>
        <NavLink to="/admin/products">
          <span aria-hidden="true">▦</span>
          Quản lý sản phẩm
        </NavLink>
        <NavLink to="/admin/orders">
          <span aria-hidden="true">▤</span>
          Quản lý đơn hàng
        </NavLink>
        <NavLink to="/admin/users">
          <span aria-hidden="true">♙</span>
          Quản lý tài khoản
        </NavLink>
        <NavLink to="/products">
          <span aria-hidden="true">⌂</span>
          Xem cửa hàng
        </NavLink>
      </nav>
      <div className="admin-sidebar-user">
        <span>{user?.fullName ?? "Admin"}</span>
        <small>{user?.email}</small>
        <button type="button" onClick={logout}>
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}
