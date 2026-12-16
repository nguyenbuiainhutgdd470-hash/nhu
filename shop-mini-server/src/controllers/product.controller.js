import * as Product from "../models/product.model.js";
import { HttpError } from "../utils/HttpError.js";

export async function getAll(req, res) {
  const result = await Product.findAll(req.valid.query);

  res.status(200).json({
    items: result.items,
    total: result.total,
    page: result.page,
    totalPages: result.totalPages
  });
}

export async function getById(req, res) {
  const product = await Product.findById(req.valid.params.id);

  if (!product) {
    throw new HttpError(404, "Không tìm thấy sản phẩm");
  }

  res.status(200).json(product);
}

export async function create(req, res) {
  const product = await Product.create(req.valid.body);

  res.status(201).json(product);
}

export async function update(req, res) {
  const product = await Product.update(
    req.valid.params.id,
    req.valid.body
  );

  if (!product) {
    throw new HttpError(404, "Không tìm thấy sản phẩm");
  }

  res.status(200).json(product);
}

export async function remove(req, res) {
  const removed = await Product.remove(req.valid.params.id);

  if (!removed) {
    throw new HttpError(404, "Không tìm thấy sản phẩm");
  }

  res.status(204).end();
}
