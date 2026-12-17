import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setMessage(
      `Yêu cầu đặt lại mật khẩu cho ${email} đã được chuẩn bị. Vui lòng gửi email đến quản trị viên để được hỗ trợ.`,
    );
  };

  return (
    <div className="container auth-page">
      <section className="auth-shell auth-shell-admin">
        <form className="form auth-form" onSubmit={handleSubmit}>
          <div className="auth-form-heading">
            <span className="auth-icon" aria-hidden="true">🔑</span>
            <h2>Quên mật khẩu</h2>
            <p>Nhập email để yêu cầu hỗ trợ đặt lại mật khẩu.</p>
          </div>
          <label>
            Email
            <span className="auth-field">
              <span aria-hidden="true">✉</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </span>
          </label>
          {message && <p className="auth-info">{message}</p>}
          <button className="btn auth-submit" type="submit">
            Gửi yêu cầu
          </button>
          <p className="auth-switch">
            <Link to="/login">← Quay lại đăng nhập</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
