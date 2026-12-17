import { api } from "./api";
import type { Order, OrderInput } from "../types/api";

const GUEST_ORDER_TOKEN_KEY = "shopmini-guest-order-token";

export async function createOrder(input: OrderInput): Promise<Order> {
  const response = await api.post<Order>("/orders", input);
  if (response.data.guestToken) {
    sessionStorage.setItem(GUEST_ORDER_TOKEN_KEY, response.data.guestToken);
  }
  return response.data;
}

export async function getOrderById(id: number): Promise<Order> {
  const guestToken = sessionStorage.getItem(GUEST_ORDER_TOKEN_KEY);
  const response = await api.get<Order>(`/orders/${id}`, {
    headers: guestToken
      ? { "X-Guest-Order-Token": guestToken }
      : undefined,
  });
  return response.data;
}

export type OrderSummary = {
  id: number;
  total: number;
  status: string;
  createdAt: string;
};

export async function getMyOrders(): Promise<OrderSummary[]> {
  const response = await api.get<OrderSummary[]>("/orders/my");
  return response.data;
}
