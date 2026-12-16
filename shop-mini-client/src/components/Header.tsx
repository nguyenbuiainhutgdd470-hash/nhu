
import { Link, NavLink } from "react-router";

import { useCart } from "../hooks/useCart";

type Props = {
  onOrdersClick: () => void;
  onHomeClick: () => void;
};

export default function Header({
  onOrdersClick,
  onHomeClick,
}: Props) {
  const { count } = useCart();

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

          <Link to="/" onClick={onHomeClick}>
            Sản phẩm
          </Link>

          <NavLink
            to="/about"
            onClick={onHomeClick}
            className={({ isActive }) => (isActive ? "active" : undefined)}
          >
            Giới thiệu
          </NavLink>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="orders-link"
            onClick={onOrdersClick}
          >
            Đơn hàng của tôi
          </button>
          <Link className="cart-link" to="/cart">
            🛒 Giỏ hàng ({count})
          </Link>
        </div>

      </div>
    </header>
  );
}
