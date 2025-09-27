import { CreateProductClientDto, Product, UpdateProductClientDto } from "@/types/inventory.types";
import { ErrorResponse } from "./users";
type CsvImportResponse = {
  message: string;
  importedCount: number;
};
const API_BASE = process.env.NEXT_PUBLIC_API_INVENTORY!;

type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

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
    const message = errorData.message || `${method} ${endpoint} failed with status ${res.status}`;
    throw new Error(message);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json();
}

export const inventoryService = {
  importProductsFromCsv: (file: File): Promise<CsvImportResponse> => { 
    const formData = new FormData();
    formData.append('file', file);
    return request<CsvImportResponse>('/product/import-csv', 'POST', formData);
  },
  createProducto: (productData: CreateProductClientDto): Promise<Product> => {
    return request<Product>('/product', 'POST', productData);
  },
  getProductos: (): Promise<Product[]> => {
    return request<Product[]>('/product', 'GET');
  },
  getProductoById: (id: string): Promise<Product> => {
    return request<Product>(`/product/${id}`, 'GET');
  },
  updateProducto: (id: string, productData: UpdateProductClientDto): Promise<Product> => {
    return request<Product>(`/product/${id}`, 'PATCH', productData);
  },
  deleteProducto: (id: string): Promise<Product> => { 
    return request<Product>(`/product/${id}`, 'DELETE');
  },

}
