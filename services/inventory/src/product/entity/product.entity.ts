export enum ProductStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export class Product {
  id: string;
  name: string;
  description?: string;
  currentStock: number;
  umbralStock: number;
  categoryId: string;
  sku: string;
  barCode: string;
  weight: number;
  dimensions: string;
  fragile: boolean;
  refrigeration: boolean;
  status: ProductStatus;
  expirationDate?: Date;
  reorderLevel?: number;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}
