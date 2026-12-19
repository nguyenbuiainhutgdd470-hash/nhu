import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import { getErrorMessage } from "../services/api";
import { getOrderById } from "../services/orderService";
import type { Order } from "../types/api";
import { formatPrice } from "../utils/format";

const SHIPPING_LABELS: Record<Order["shippingMethod"], string> = {
  standard: "Giao hỏa tốc",
  express: "Giao hàng nhanh",
};

const PAYMENT_LABELS: Record<Order["paymentMethod"], string> = {
  cod: "Thanh toán khi nhận hàng (COD)",
  "bank-transfer": "Chuyển khoản ngân hàng",
  qr: "Thanh toán qua mã QR",
};

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id || !Number.isInteger(Number(id))) {
      setError("Mã đơn hàng không hợp lệ");
      setLoading(false);
      return;
    }

    setLoading(true);
    getOrderById(Number(id))
      .then((result) => {
        setOrder(result);
        setError("");
      })
      .catch((loadError) => setError(getErrorMessage(loadError)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <p className="container status" role="status">
        Đang tải đơn hàng...
      </p>
    );
  }

  if (error || !order) {
    return (
      <section className="container page-message" role="alert">
        <h1>Không tải được đơn hàng</h1>
        <p>{error || "Không tìm thấy đơn hàng"}</p>
        <Link className="btn page-action-link" to="/">
          Về trang chủ
        </Link>
      </section>
    );
  }

  return (
    <section className="container checkout-success lab-order-success">
      <div className="checkout-success-icon" aria-hidden="true">✓</div>
      <p className="checkout-eyebrow">ÁI NHƯ STORE</p>
      <h1>Đặt hàng thành công!</h1>
      <p>Cảm ơn {order.customerName}. Đơn hàng của bạn đang chờ xác nhận.</p>
      <div className="checkout-success-details">
        <span>Mã đơn hàng</span>
        <strong>{order.id}</strong>
        <span>Người nhận</span>
        <strong>{order.customerName}</strong>
        <span>Số điện thoại</span>
        <strong>{order.phone}</strong>
        <span>Địa chỉ</span>
        <strong>{order.address}</strong>
        <span>Vận chuyển</span>
        <strong>
          {SHIPPING_LABELS[order.shippingMethod]} · {formatPrice(order.shippingFee)}
        </strong>
        <span>Thanh toán</span>
        <strong>{PAYMENT_LABELS[order.paymentMethod]}</strong>
        <span>Trạng thái</span>
        <strong>{order.status}</strong>
        <span>Tổng thanh toán</span>
        <strong className="checkout-total">{formatPrice(order.total)}</strong>
      </div>
      {order.paymentMethod !== "cod" && (
        <p className="checkout-payment-reminder" role="status">
          Phương thức thanh toán này chưa được xử lý trực tuyến. Đơn hàng đang
          chờ cửa hàng xác nhận; vui lòng không chuyển tiền theo thông tin chưa
          được cung cấp.
        </p>
      )}
      <table className="lab-order-items">
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th>Số lượng</th>
            <th>Đơn giá</th>
            <th>Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.productId}>
              <td>{item.name}</td>
              <td>{item.quantity}</td>
              <td>{formatPrice(item.unitPrice)}</td>
              <td>{formatPrice(item.unitPrice * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Link className="btn checkout-submit" to="/">
        Tiếp tục mua sắm
      </Link>
    </section>
  );
}
