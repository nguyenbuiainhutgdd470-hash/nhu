import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";
import { createOrder } from "../services/orderService";
import { formatPrice } from "../utils/format";

type FormData = {
  customerName: string;
  phone: string;
  address: string;
};

export default function CheckoutPage() {
  const { items, total, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData>({
    customerName: user?.fullName ?? "",
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  if (items.length === 0) {
    return (
      <div className="container status">
        <p>Giỏ hàng đang trống.</p>
        <Link to="/">← Tiếp tục mua sắm</Link>
      </div>
    );
  }

  const handleChange = (name: keyof FormData, value: string) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const validate = (): boolean => {
    const nextErrors: Partial<FormData> = {};
    if (form.customerName.trim().length < 2) {
      nextErrors.customerName = "Nhập họ tên";
    }
    if (!/^0\d{9}$/.test(form.phone.trim())) {
      nextErrors.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0";
    }
    if (form.address.trim().length < 5) {
      nextErrors.address = "Nhập địa chỉ giao hàng";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError("");
    try {
      const order = await createOrder({
        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      });
      clear();
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container checkout">
      <form className="form" onSubmit={handleSubmit} noValidate>
        <h2>Thông tin giao hàng</h2>
        <label>
          Họ tên
          <input
            value={form.customerName}
            onChange={(event) =>
              handleChange("customerName", event.target.value)
            }
          />
          {errors.customerName && (
            <small className="error">{errors.customerName}</small>
          )}
        </label>
        <label>
          Số điện thoại
          <input
            value={form.phone}
            onChange={(event) => handleChange("phone", event.target.value)}
          />
          {errors.phone && <small className="error">{errors.phone}</small>}
        </label>
        <label>
          Địa chỉ
          <textarea
            rows={3}
            value={form.address}
            onChange={(event) => handleChange("address", event.target.value)}
          />
          {errors.address && (
            <small className="error">{errors.address}</small>
          )}
        </label>
        {serverError && <p className="error">{serverError}</p>}
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? "Đang gửi..." : `Đặt hàng · ${formatPrice(total)}`}
        </button>
      </form>

      <aside className="order-summary">
        <h3>Đơn hàng ({items.length} sản phẩm)</h3>
        {items.map(({ product, quantity }) => (
          <p key={product.id}>
            {product.name} × {quantity}
            <span>{formatPrice(product.price * quantity)}</span>
          </p>
        ))}
        <p className="order-total">
          Tổng cộng <strong>{formatPrice(total)}</strong>
        </p>
      </aside>
    </div>
  );
}
