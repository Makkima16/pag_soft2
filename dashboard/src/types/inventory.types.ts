// ./src/types/inventory.types.ts

export enum ProductStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export type Product = {
  id: string;
  name: string;
  description?: string;
  currentStock: number;
  umbralStock: number; // Corrected typo from 'ubralStock' if that was intended
  categoryId: string;
  sku: string;
  barCode: string;
  weight: number;
  dimensions: string; // e.g., "10x20x5 cm"
  fragile: boolean;
  refrigeration: boolean;
  status: ProductStatus;
  expirationDate?: Date;
  reorderLevel?: number;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

// Use 'type' alias instead of an empty interface extending another type
export type CreateProductClientDto = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;

// Use 'type' alias instead of an empty interface extending another type
export type UpdateProductClientDto = Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'sku'>>;

export interface DeleteResponse {
  message?: string;
  success?: boolean;
  affected?: number; // Number of records affected by the delete operation
}
