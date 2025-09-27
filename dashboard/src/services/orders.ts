import { Order } from "@/types/order.type"
import { ErrorResponse } from "./users"

const API_BASE = process.env.NEXT_PUBLIC_API_ORDERS!


type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

async function request<T>(
  endpoint: string,
  method: HTTPMethod,
  body?: Record<string, unknown>,
): Promise<T> {
  const url = `${API_BASE}${endpoint}`
  const options: RequestInit = {
    method,
    headers: { 'Content-Type': 'application/json' },
  }
  if (body && (method === 'POST' || method === 'PUT' || method === 'DELETE')) {
    options.body = JSON.stringify(body)
  }

  const res = await fetch(url, options)
  if (!res.ok) {
    const errorData: ErrorResponse = await res.json().catch(() => ({}));
    const message = errorData.message || `${method} ${endpoint} failed`;
    throw new Error(message)
  }

  return res.json()
}

export const ordersServices = {
  // GET /products
  getOrders: () => request<Order[]>('/order', 'GET'),

  // POST /products/create
  createOrders: (dealerAssignment: Omit<Order, 'id'>) =>
    request<Order>('/order/create', 'POST', dealerAssignment),

  // PUT /products/update
  updateOrders: (dealerAssignment: Order) =>
        request<Order>(`/order/${dealerAssignment.orderId}`, 'PATCH', dealerAssignment),

  // DELETE /products/delete
  deleteOrders: (id: number) =>
    request<Order>(`/order/${id}`, 'PATCH'),
}
