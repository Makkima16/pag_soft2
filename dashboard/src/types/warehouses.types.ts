export enum WarehouseStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  MAINTENANCE = 'MAINTENANCE',
}

export interface Warehouse {
  id: string;
  name: string;
  address: string;
  cityId: string;
  managerId: string;
  capacityM2: number;
  status: WarehouseStatus;
  lat: number;
  long: number;
  createdAt: Date;
  updatedAt: Date;
}



