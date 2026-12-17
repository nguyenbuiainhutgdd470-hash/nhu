import * as Order from "../models/order.model.js";
import { HttpError } from "../utils/HttpError.js";
import {
  signGuestOrderToken,
  verifyGuestOrderToken
} from "../utils/token.js";

export async function getAll(req, res) {
  const orders = await Order.findAll(req.valid.query.status);

  res.status(200).json(orders);
}

export async function create(req, res) {
  const order = await Order.create({
    ...req.valid.body,
    userId: req.user?.id ?? null
  });

  res.status(201).json({
    ...order,
    guestToken: req.user
      ? undefined
      : signGuestOrderToken(order.id)
  });
}

export async function getMine(req, res) {
  res.json(await Order.findByUser(req.user.id));
}

export async function getById(req, res) {
  const order = await Order.findById(req.valid.params.id);

  const guestToken = req.headers["x-guest-order-token"];
  let guestOrderId;
  if (guestToken) {
    try {
      guestOrderId = verifyGuestOrderToken(guestToken).orderId;
    } catch {
      guestOrderId = undefined;
    }
  }

  const canAccess =
    (req.user &&
      (order?.userId === req.user.id || req.user.role === "admin")) ||
    (order?.userId === null && guestOrderId === order.id);

  if (!order || !canAccess) {
    throw new HttpError(404, "Không tìm thấy đơn hàng");
  }

  res.status(200).json(order);
}

export async function updateStatus(req, res) {
  const order = await Order.updateStatus(
    req.valid.params.id,
    req.valid.body.status
  );

  res.status(200).json(order);
}
