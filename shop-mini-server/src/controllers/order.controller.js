import * as Order from "../models/order.model.js";
import { HttpError } from "../utils/HttpError.js";

export async function getAll(req, res) {
  const orders = await Order.findAll(req.valid.query.status);

  res.status(200).json(orders);
}

export async function create(req, res) {
  const order = await Order.create(req.valid.body);

  res.status(201).json(order);
}

export async function getById(req, res) {
  const order = await Order.findById(req.valid.params.id);

  if (!order) {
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
