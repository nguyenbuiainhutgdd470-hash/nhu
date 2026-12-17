import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";

export default function LoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [accountType, setAccountType] = useState<"customer" | "admin">(
    "customer",
  );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const loggedInUser = await login(email, password);
      if (loggedInUser.role !== accountType) {
        logout();
        setError(
          accountType === "admin"
            ? "Tài khoản này không có quyền quản trị."
            : "Hãy chọn chế độ quản trị để đăng nhập tài khoản admin.",
        );
        return;
      }
      navigate(accountType === "admin" ? "/admin/products" : from, {
        replace: true,
      });
    } catch (loginError) {
      setError(getErrorMessage(loginError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-page">
      <section
        className={`auth-shell${accountType === "admin" ? " auth-shell-admin" : ""}`}
      >
        {accountType === "customer" && (
          <div className="auth-intro">
          <span className="auth-eyebrow">CHÀO MỪNG TRỞ LẠI</span>
          <h1>Đăng nhập để tiếp tục mua sắm</h1>
          <p>
            Quản lý giỏ hàng, theo dõi đơn hàng và khám phá sản phẩm phù hợp
            với bạn.
          </p>
          <div className="auth-benefits">
            <span>✓ Đơn hàng được lưu an toàn</span>
            <span>✓ Thanh toán nhanh chóng</span>
            <span>✓ Theo dõi trạng thái dễ dàng</span>
          </div>
          </div>
        )}

        <form className="form auth-form" onSubmit={handleSubmit}>
          <div className="auth-form-heading">
            <span className="auth-icon" aria-hidden="true">♡</span>
            <h2>Đăng nhập</h2>
            <p>Nhập thông tin tài khoản của bạn</p>
          </div>

          <div className="auth-account-tabs" role="group" aria-label="Loại tài khoản">
            <button
              type="button"
              className={accountType === "customer" ? "active" : ""}
              onClick={() => setAccountType("customer")}
            >
              Khách hàng
            </button>
            <button
              type="button"
              className={accountType === "admin" ? "active" : ""}
              onClick={() => setAccountType("admin")}
            >
              Quản trị viên
            </button>
          </div>

          <label>
            Email
            <span className="auth-field">
              <span aria-hidden="true">✉</span>
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </span>
          </label>

          <label>
            Mật khẩu
            <span className="auth-field">
              <span aria-hidden="true">●</span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                className={`password-toggle${showPassword ? " is-visible" : ""}`}
                type="button"
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                👁
              </button>
            </span>
          </label>

          {error && <p className="error auth-error">{error}</p>}
          <button className="btn auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
          <p className="auth-switch">
            Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
          </p>
          <p className="auth-switch">
            <Link to="/forgot-password">Quên mật khẩu?</Link>
          </p>
          {accountType === "customer" && (
            <Link className="guest-checkout" to="/checkout">
              Tiếp tục với tư cách khách vãng lai
            </Link>
          )}
        </form>
      </section>
    </div>
  );
}
