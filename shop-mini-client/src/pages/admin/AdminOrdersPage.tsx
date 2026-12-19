import { useEffect, useState } from "react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import { api, getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";

type AdminOrder = {
  id: number;
  customerName: string;
  phone: string;
  shippingMethod: "standard" | "express";
  shippingFee: number;
  paymentMethod: "cod" | "bank-transfer" | "qr";
  total: number;
  status: string;
  createdAt: string;
};

const STATUSES = ["pending", "confirmed", "shipping", "done", "cancelled"];
const SHIPPING_LABELS: Record<AdminOrder["shippingMethod"], string> = {
  standard: "Hỏa tốc",
  express: "Giao nhanh",
};
const PAYMENT_LABELS: Record<AdminOrder["paymentMethod"], string> = {
  cod: "COD",
  "bank-transfer": "Chuyển khoản",
  qr: "QR (mô phỏng)",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    const response = await api.get<AdminOrder[]>("/orders");
    setOrders(response.data);
  };

  useEffect(() => {
    load().catch((loadError) => setError(getErrorMessage(loadError)));
  }, []);

  const updateStatus = async (id: number, status: string) => {
    setError("");
    setMessage("");
    try {
      await api.patch(`/orders/${id}/status`, { status });
      setMessage(`Đã cập nhật đơn #${id}`);
      await load();
    } catch (updateError) {
      setError(getErrorMessage(updateError));
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <h1>Quản lý đơn hàng</h1>
        <p className="admin-subtitle">
          Theo dõi và cập nhật trạng thái đơn hàng của khách.
        </p>
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
        <div className="admin-table-wrap">
          <table className="cart-table admin-product-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Điện thoại</th>
                <th>Vận chuyển</th>
                <th>Thanh toán</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>{order.customerName}</td>
                  <td>{order.phone}</td>
                  <td>
                    {SHIPPING_LABELS[order.shippingMethod]} (
                    {formatPrice(order.shippingFee)})
                  </td>
                  <td>{PAYMENT_LABELS[order.paymentMethod]}</td>
                  <td>{formatPrice(order.total)}</td>
                  <td>
                    <select
                      value={order.status}
                      onChange={(event) =>
                        updateStatus(order.id, event.target.value)
                      }
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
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
