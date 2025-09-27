export class OrderDetail {
  id: string;
  orderId: string;
  productId: string;
  amount: number;
  unitaryPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

export class DealerAssignment {
  id: string;
  orderId: string;
  dealerId: string;
  date: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}
