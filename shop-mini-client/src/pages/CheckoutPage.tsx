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

type ShippingMethod = "standard" | "express";
type PaymentMethod = "cod" | "bank-transfer" | "qr";

const SHIPPING_OPTIONS: {
  value: ShippingMethod;
  label: string;
  description: string;
  fee: number;
}[] = [
  {
    value: "standard",
    label: "Giao hỏa tốc",
    description: "Dự kiến giao trong 4 giờ",
    fee: 150000,
  },
  {
    value: "express",
    label: "Giao hàng nhanh",
    description: "Dự kiến giao trong 1–2 ngày",
    fee: 50000,
  },
];

const PAYMENT_OPTIONS: {
  value: PaymentMethod;
  label: string;
  description: string;
}[] = [
  {
    value: "cod",
    label: "Thanh toán khi nhận hàng (COD)",
    description: "Thanh toán trực tiếp khi nhận đơn hàng",
  },
  {
    value: "bank-transfer",
    label: "Chuyển khoản ngân hàng",
    description: "Đơn hàng sẽ chờ xác nhận chuyển khoản",
  },
  {
    value: "qr",
    label: "Thanh toán qua mã QR",
    description: "Phương thức mô phỏng, chưa xử lý giao dịch thật",
  },
];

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
  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethod>("standard");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const shippingFee =
    SHIPPING_OPTIONS.find((option) => option.value === shippingMethod)?.fee ?? 0;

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
        shippingMethod,
        paymentMethod,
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
        <div className="checkout-heading">
          <h2>Thông tin giao hàng</h2>
          <p>Vui lòng nhập chính xác thông tin để đơn hàng được giao đến bạn.</p>
        </div>
        <div className="checkout-field">
          <label htmlFor="checkout-name">Họ và tên <span>*</span></label>
          <input
            id="checkout-name"
            name="customerName"
            type="text"
            autoComplete="name"
            required
            aria-invalid={Boolean(errors.customerName)}
            aria-describedby={errors.customerName ? "checkout-name-error" : undefined}
            value={form.customerName}
            onChange={(event) =>
              handleChange("customerName", event.target.value)
            }
          />
          {errors.customerName && (
            <small className="error" id="checkout-name-error">{errors.customerName}</small>
          )}
        </div>
        <div className="checkout-field">
          <label htmlFor="checkout-phone">Số điện thoại <span>*</span></label>
          <input
            id="checkout-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="Ví dụ: 0912345678"
            maxLength={10}
            required
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "checkout-phone-error" : undefined}
            value={form.phone}
            onChange={(event) =>
              handleChange("phone", event.target.value.replace(/\D/g, "").slice(0, 10))
            }
          />
          {errors.phone && <small className="error" id="checkout-phone-error">{errors.phone}</small>}
        </div>
        <div className="checkout-field">
          <label htmlFor="checkout-address">Địa chỉ nhận hàng <span>*</span></label>
          <textarea
            id="checkout-address"
            name="address"
            autoComplete="street-address"
            placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
            rows={3}
            required
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? "checkout-address-error" : undefined}
            value={form.address}
            onChange={(event) => handleChange("address", event.target.value)}
          />
          {errors.address && (
            <small className="error" id="checkout-address-error">{errors.address}</small>
          )}
        </div>
        <section className="checkout-panel">
          <h2>Phương thức giao hàng</h2>
          <div className="checkout-choice-list">
            {SHIPPING_OPTIONS.map((option) => (
              <label className="checkout-choice" key={option.value}>
                <input
                  type="radio"
                  name="shippingMethod"
                  value={option.value}
                  checked={shippingMethod === option.value}
                  onChange={() => setShippingMethod(option.value)}
                />
                <span className="checkout-choice-copy">
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </span>
                <strong>{formatPrice(option.fee)}</strong>
              </label>
            ))}
          </div>
        </section>
        <section className="checkout-panel">
          <h2>Phương thức thanh toán</h2>
          <div className="checkout-choice-list">
            {PAYMENT_OPTIONS.map((option) => (
              <label
                className="checkout-choice checkout-payment-choice"
                key={option.value}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={option.value}
                  checked={paymentMethod === option.value}
                  onChange={() => setPaymentMethod(option.value)}
                />
                <span className="checkout-choice-copy">
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </span>
              </label>
            ))}
          </div>
          {paymentMethod !== "cod" && (
            <p className="checkout-payment-notice" role="note">
              Cửa hàng chưa kết nối cổng thanh toán. Đơn hàng sẽ chưa được đánh
              dấu đã thanh toán; không hiển thị mã QR hoặc thông tin tài khoản
              giả.
            </p>
          )}
        </section>
        {serverError && <p className="error">{serverError}</p>}
        <button className="btn" type="submit" disabled={submitting} aria-busy={submitting}>
          {submitting
            ? "Đang gửi..."
            : `Đặt hàng · ${formatPrice(total + shippingFee)}`}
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
        <p>
          Tạm tính
          <span>{formatPrice(total)}</span>
        </p>
        <p>
          Phí vận chuyển
          <span>{formatPrice(shippingFee)}</span>
        </p>
        <p>
          Thanh toán
          <span>
            {PAYMENT_OPTIONS.find((option) => option.value === paymentMethod)?.label}
          </span>
        </p>
        <p className="order-total">
          Tổng cộng <strong>{formatPrice(total + shippingFee)}</strong>
        </p>
      </aside>
    </div>
  );
}
