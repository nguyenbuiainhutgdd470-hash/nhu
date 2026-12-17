import { useEffect, useState } from "react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import { api, getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";

type AdminStats = {
  products: number;
  orders: number;
  users: number;
  revenue: number;
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<AdminStats>("/admin/stats")
      .then((response) => setStats(response.data))
      .catch((loadError) => setError(getErrorMessage(loadError)));
  }, []);

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <div className="admin-page-heading">
          <div>
            <span className="admin-kicker">BẢNG ĐIỀU KHIỂN</span>
            <h1>Tổng quan cửa hàng</h1>
            <p>Theo dõi nhanh tình hình sản phẩm, đơn hàng và tài khoản.</p>
          </div>
        </div>
        {error && <p className="error">{error}</p>}
        {!stats && !error && <p className="status">Đang tải thống kê...</p>}
        {stats && (
          <div className="admin-stat-grid">
            <article className="admin-stat-card">
              <span>▦</span>
              <div>
                <small>Sản phẩm</small>
                <strong>{stats.products}</strong>
              </div>
            </article>
            <article className="admin-stat-card">
              <span>▤</span>
              <div>
                <small>Đơn hàng</small>
                <strong>{stats.orders}</strong>
              </div>
            </article>
            <article className="admin-stat-card">
              <span>♙</span>
              <div>
                <small>Tài khoản</small>
                <strong>{stats.users}</strong>
              </div>
            </article>
            <article className="admin-stat-card admin-stat-revenue">
              <span>₫</span>
              <div>
                <small>Doanh thu</small>
                <strong>{formatPrice(stats.revenue)}</strong>
              </div>
            </article>
          </div>
        )}
        <section className="admin-welcome-card">
          <span aria-hidden="true">✦</span>
          <div>
            <h2>Chào mừng bạn đến khu vực quản trị</h2>
            <p>
              Sử dụng menu bên trái để quản lý sản phẩm, đơn hàng và tài khoản
              người dùng.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
