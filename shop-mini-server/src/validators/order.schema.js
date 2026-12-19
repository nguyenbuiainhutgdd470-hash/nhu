import { z } from "zod";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipping",
  "done",
  "cancelled"
];

export const orderSchema = z.object({
  customerName: z.string()
    .trim()
    .min(2, "Họ tên tối thiểu 2 ký tự.")
    .max(100),
  phone: z.string()
    .trim()
    .regex(/^0\d{9}$/, "Số điện thoại phải có đúng 10 chữ số và bắt đầu bằng 0."),
  address: z.string()
    .trim()
    .min(5, "Địa chỉ quá ngắn.")
    .max(255),
  shippingMethod: z.enum(["standard", "express"]).default("standard"),
  paymentMethod: z.enum(["cod", "bank-transfer", "qr"]).default("cod"),
  items: z.array(z.object({
    productId: z.coerce.number().int().positive(),
    quantity: z.coerce.number().int().min(1).max(99)
  }))
    .min(1, "Giỏ hàng đang trống.")
});

export const orderQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional()
});

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES)
});
