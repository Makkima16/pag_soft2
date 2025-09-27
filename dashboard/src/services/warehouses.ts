import { Warehouse } from "@/types/warehouses.types";
import { ErrorResponse } from "./users";
type CsvImportResponse = {
  message: string;
  importedCount: number;
};
const API_BASE = process.env.NEXT_PUBLIC_API_INVENTORY!;

type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'; // Añadido PATCH

async function request<T>(
  endpoint: string,
  method: HTTPMethod,
  body?: unknown | FormData, // Cambia aquí
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const options: RequestInit = {
    method,
  };

  if (body instanceof FormData) {
    options.body = body;
  } else if (body) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);
  if (!res.ok) {
    const errorData: ErrorResponse = await res.json().catch(() => ({ message: res.statusText }));
    const message = errorData.message || `${method} ${endpoint} failed`;
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T; 
  }
  return res.json();
}

export const warehouseServices = {

  create: (dto: Warehouse): Promise<Warehouse> => {
    return request<Warehouse>('/warehouse', 'POST', dto);
  },


  findAll: (): Promise<Warehouse[]> => {
    return request<Warehouse[]>('/warehouse', 'GET');
  },


  findOne: (id: string): Promise<Warehouse> => {
    return request<Warehouse>(`/warehouse/${id}`, 'GET');
  },

  update: (id: string, dto: Warehouse): Promise<Warehouse> => {
    return request<Warehouse>(`/warehouse/${id}`, 'PATCH', dto); 
  },


  remove: (id: string): Promise<void> => {
    return request<void>(`/warehouse/${id}`, 'DELETE');
  },

  importCsv: (file: File): Promise<CsvImportResponse> => { 
    const formData = new FormData();
    formData.append('file', file);
    return request<CsvImportResponse>('/warehouse/import-csv', 'POST', formData);
  },
};