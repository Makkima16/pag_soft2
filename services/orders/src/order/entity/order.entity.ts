import { OrderDetail } from './order-detail.entity';
import { DealerAssignment } from '../../dealer-assignment/entity/dealer-assignment.entity';

export class Order {
  id: string;
  clientEmail: string;
  date: Date;
  status: string;
  orderLocation: string;
  code: string;
  orderDetails?: OrderDetail[];
  dealerAssignments?: DealerAssignment[];
  createdAt: Date;
  updatedAt: Date;
}
