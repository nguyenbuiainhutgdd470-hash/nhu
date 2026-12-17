import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setConfirmError("");

    if (password !== confirmPassword) {
      setConfirmError("Mật khẩu nhập lại không khớp.");
      return;
    }

    setSubmitting(true);
    try {
      await register(fullName, email, password);
      navigate("/", { replace: true });
    } catch (registerError) {
      setError(getErrorMessage(registerError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-page">
      <section className="auth-shell register-shell">
        <div className="auth-intro register-intro">
          <span className="auth-eyebrow">BẮT ĐẦU HÀNH TRÌNH</span>
          <h1>Tạo tài khoản Ái Như Store</h1>
          <p>
            Đăng ký để lưu đơn hàng, theo dõi trạng thái và nhận trải nghiệm mua
            sắm thuận tiện hơn.
          </p>
          <div className="auth-benefits">
            <span>✓ Tạo tài khoản miễn phí</span>
            <span>✓ Quản lý đơn hàng dễ dàng</span>
            <span>✓ Thanh toán nhanh hơn lần sau</span>
          </div>
        </div>

        <form className="form auth-form register-form" onSubmit={handleSubmit}>
          <div className="auth-form-heading">
            <span className="auth-icon" aria-hidden="true">✦</span>
            <h2>Đăng ký tài khoản</h2>
            <p>Điền thông tin để bắt đầu mua sắm</p>
          </div>

          <label>
            Họ tên
            <span className="auth-field">
              <span aria-hidden="true">♙</span>
              <input
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Nguyễn Văn An"
                required
              />
            </span>
          </label>
          <label>
            Email
            <span className="auth-field">
              <span aria-hidden="true">✉</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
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
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Tối thiểu 8 ký tự"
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
          <label>
            Nhập lại mật khẩu
            <span
              className={`auth-field${confirmError ? " auth-field-error" : ""}`}
            >
              <span aria-hidden="true">●</span>
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  if (confirmError) setConfirmError("");
                }}
                placeholder="Nhập lại mật khẩu"
                required
              />
              <button
                className={`password-toggle${showConfirmPassword ? " is-visible" : ""}`}
                type="button"
                aria-label={
                  showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                }
                aria-pressed={showConfirmPassword}
                onClick={() =>
                  setShowConfirmPassword((visible) => !visible)
                }
              >
                👁
              </button>
            </span>
            {confirmError && (
              <small className="field-error" role="alert">
                {confirmError}
              </small>
            )}
          </label>
          {error && <p className="error auth-error">{error}</p>}
          <button className="btn auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Đang đăng ký..." : "Tạo tài khoản"}
          </button>
          <p className="auth-switch">
            Đã có tài khoản? <Link to="/login">Đăng nhập ngay</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
