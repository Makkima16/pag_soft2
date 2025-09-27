import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { OrderDetailService } from './order-detail.service';
import { OrderDetailController } from './order-detail.controller';
import { PrismaService } from '../prisma.service';
import { DealerAssignmentModule } from '../dealer-assignment/dealer-assignment.module';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [DealerAssignmentModule, HttpModule],
  controllers: [OrderController, OrderDetailController],
  providers: [OrderService, OrderDetailService, PrismaService],
})
export class OrderModule {}
