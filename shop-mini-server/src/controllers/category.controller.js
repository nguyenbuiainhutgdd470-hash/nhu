import * as Category from "../models/category.model.js";

export async function getAll(req, res) {
  const categories = await Category.findAll();

  res.status(200).json(categories);
}
