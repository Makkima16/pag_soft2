// --- src/services/dealerAssignmentApiService.ts ---

import { CreateDealer, DealerAssignment, UpdateDealerAssignment } from "@/types/dealerAssignament";
import { ErrorResponse } from "./users";

// Asegúrate de que la ruta de importación sea correcta para tus nuevos tipos


const API_BASE = process.env.NEXT_PUBLIC_API_DEALER_ASSIGNMENT!;

type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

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

  const res = await fetch(url, options);
  if (!res.ok) {
    const errorData: ErrorResponse = await res.json().catch(() => ({}));
    const message = errorData.message || `${method} ${endpoint} failed`;
    throw new Error(message);
  }

  return res.json()
}

export const dealerAssignmentApiService = {
  createDealerAssignament: (assignment: Omit<CreateDealer, 'id'>) =>
    request<CreateDealer>('/dealer-assignment', 'POST', assignment),

  getAllDealerAssignments: (): Promise<DealerAssignment[]> =>
    request<DealerAssignment[]>('/dealer-assignment', 'GET'),

  getDealerAssignmentById: (id: string): Promise<DealerAssignment> =>
    request<DealerAssignment>(`/dealer-assignment/${id}`, 'GET'),

  updateDealerAssignment: (id: string, dto: UpdateDealerAssignment): Promise<DealerAssignment> =>
    request<DealerAssignment>(`/dealer-assignment/${id}`, 'PATCH', dto),

  deleteDealerAssignment: (id: string): Promise<DealerAssignment | { message: string } | undefined> =>
    request<DealerAssignment | { message: string } | undefined>(`/dealer-assignment/${id}`, 'DELETE'),
};