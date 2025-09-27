// services/orderDetailService.ts

const API_BASE = process.env.NEXT_PUBLIC_API_ORDERS!;

interface ErrorResponse {
  message?: string;
}

export type OrderDetail = {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  price: number;
};

type HTTPMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

async function request<T>(
  endpoint: string,
  method: HTTPMethod,
  body?: Record<string, unknown>
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const options: RequestInit = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body && (method === 'POST' || method === 'PATCH' || method === 'DELETE')) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);
  if (!res.ok) {
    const errorData: ErrorResponse = await res.json().catch(() => ({}));
    const message = errorData.message || `${method} ${endpoint} failed`;
    throw new Error(message);
  }

  return res.json();
}

export const orderDetailService = {
  // POST /order-detail
  create: (payload: Omit<OrderDetail, 'id'>) =>
    request<OrderDetail>('/order-detail', 'POST', payload),

  // GET /order-detail
  findAll: () =>
    request<OrderDetail[]>('/order-detail', 'GET'),

  // GET /order-detail/:id
  findOne: (id: number) =>
    request<OrderDetail>(`/order-detail/${id}`, 'GET'),

  // PATCH /order-detail/:id
  update: (
    id: number,
    updates: Partial<Omit<OrderDetail, 'id'>>
  ) =>
    request<OrderDetail>(`/order-detail/${id}`, 'PATCH', updates),

  // DELETE /order-detail/:id
  remove: (id: number) =>
    request<{ success: boolean }>(`/order-detail/${id}`, 'DELETE'),
};
