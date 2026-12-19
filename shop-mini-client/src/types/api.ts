import type { Product } from "../data/products";

export type Category = {
  id: number;
  name: string;
  productCount: number;
};

export type ProductSort = "newest" | "price_asc" | "price_desc";

export type ProductQuery = {
  keyword?: string;
  categoryId?: number;
  sort?: ProductSort;
  page?: number;
  limit?: number;
};

export type ProductPage = {
  items: Product[];
  total: number;
  page: number;
  totalPages: number;
};

export type OrderInput = {
  customerName: string;
  phone: string;
  address: string;
  shippingMethod: "standard" | "express";
  paymentMethod: "cod" | "bank-transfer" | "qr";
  items: { productId: number; quantity: number }[];
};

export type Order = {
  id: number;
  customerName: string;
  phone: string;
  address: string;
  shippingMethod: "standard" | "express";
  shippingFee: number;
  paymentMethod: "cod" | "bank-transfer" | "qr";
  total: number;
  status: string;
  createdAt: string;
  guestToken?: string;
  items: {
    productId: number;
    name: string;
    quantity: number;
    unitPrice: number;
  }[];
};
