import { useEffect, useState } from "react";
import { Link } from "react-router";

import { getMyOrders } from "../services/orderService";
import type { OrderSummary } from "../services/orderService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyOrders()
      .then(setOrders)
      .catch((loadError) => setError(getErrorMessage(loadError)));
  }, []);

  if (error) {
    return (
      <section className="container my-orders-page">
        <div className="my-orders-heading">
          <div>
            <span className="my-orders-eyebrow">TÀI KHOẢN CỦA BẠN</span>
            <h1>Đơn hàng của tôi</h1>
          </div>
        </div>
        <section className="my-orders-message my-orders-error" role="alert">
          <h2>Không tải được đơn hàng</h2>
          <p>{error}</p>
        </section>
      </section>
    );
  }
  if (!orders) {
    return (
      <section className="container my-orders-page">
        <div className="my-orders-heading">
          <div>
            <span className="my-orders-eyebrow">TÀI KHOẢN CỦA BẠN</span>
            <h1>Đơn hàng của tôi</h1>
          </div>
        </div>
        <p className="my-orders-message" role="status">Đang tải đơn hàng...</p>
      </section>
    );
  }

  return (
    <section className="container my-orders-page">
      <header className="my-orders-heading">
        <div>
          <span className="my-orders-eyebrow">TÀI KHOẢN CỦA BẠN</span>
          <h1>Đơn hàng của tôi</h1>
          <p>Theo dõi trạng thái và xem lại các đơn hàng bạn đã đặt.</p>
        </div>
        {orders.length > 0 && (
          <span className="my-orders-count">
            {orders.length} <small>đơn hàng</small>
          </span>
        )}
      </header>
      {orders.length === 0 ? (
        <section className="my-orders-empty">
          <span aria-hidden="true">▤</span>
          <h2>Bạn chưa có đơn hàng nào</h2>
          <p>Các đơn hàng đã đặt sẽ được lưu và hiển thị tại đây.</p>
          <Link className="btn" to="/products">Khám phá sản phẩm</Link>
        </section>
      ) : (
        <div className="my-orders-list">
          {orders.map((order) => (
            <article className="my-order-card" key={order.id}>
              <div className="my-order-card-heading">
                <div>
                  <span className="my-orders-eyebrow">MÃ ĐƠN HÀNG</span>
                  <h2>#{order.id}</h2>
                </div>
                <span
                  className={`my-order-status my-order-status-${order.status}`}
                >
                  {getOrderStatusLabel(order.status)}
                </span>
              </div>
              <div className="my-order-card-details">
                <div>
                  <span>Ngày đặt</span>
                  <time dateTime={order.createdAt}>
                    {new Date(order.createdAt).toLocaleString("vi-VN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </time>
                </div>
                <div>
                  <span>Tổng thanh toán</span>
                  <strong>{formatPrice(order.total)}</strong>
                </div>
                <Link to={`/orders/${order.id}`}>
                  Xem chi tiết <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function getOrderStatusLabel(status: string): string {
  switch (status) {
    case "pending":
      return "Chờ xác nhận";
    case "confirmed":
      return "Đã xác nhận";
    case "shipping":
      return "Đang giao";
    case "done":
      return "Hoàn thành";
    case "cancelled":
      return "Đã hủy";
    default:
      return status;
  }
}
