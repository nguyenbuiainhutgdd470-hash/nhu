
import { Link, NavLink } from "react-router";

import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";

type Props = {
  onOrdersClick: () => void;
  onHomeClick: () => void;
};

export default function Header({
  onOrdersClick,
  onHomeClick,
}: Props) {
  const { count } = useCart();
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo" onClick={onHomeClick}>
          <span className="logo-heart" aria-hidden="true">♡</span>
          <span className="logo-name">Ái Như Store</span>
        </Link>

        <nav className="nav">
          <NavLink
            to="/"
            end
            onClick={onHomeClick}
            className={({ isActive }) => (isActive ? "active" : undefined)}
          >
            Trang chủ
          </NavLink>

          <NavLink
            to="/products"
            onClick={onHomeClick}
            className={({ isActive }) => (isActive ? "active" : undefined)}
          >
            Sản phẩm
          </NavLink>

          <NavLink
            to="/about"
            onClick={onHomeClick}
            className={({ isActive }) => (isActive ? "active" : undefined)}
          >
            Giới thiệu
          </NavLink>
        </nav>

        <div className="header-actions">
          {user && (
            <>
              <button
                type="button"
                className="orders-link"
                onClick={onOrdersClick}
              >
                Đơn của tôi
              </button>
              {user.role === "admin" && (
                <NavLink to="/admin/products">Quản trị</NavLink>
              )}
              <span className="hello">
                {user.role === "admin" ? "Chào Admin" : `Chào, ${user.fullName}`}
              </span>
              <button type="button" className="logout-btn" onClick={logout}>
                Đăng xuất
              </button>
            </>
          )}
          {!user && <Link to="/login">Đăng nhập</Link>}
          <Link className="cart-link" to="/cart">
            🛒 Giỏ hàng ({count})
          </Link>
        </div>

      </div>
    </header>
  );
}
