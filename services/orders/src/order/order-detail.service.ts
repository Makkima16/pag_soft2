import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import axios from 'axios';

@Injectable()
export class OrderDetailService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    const productExists = await this.validateProduct(data.productId);
    if (!productExists) {
      throw new BadRequestException('El producto no existe en Inventory');
    }
    return this.prisma.orderDetail.create({ data });
  }

  async findAll() {
    return this.prisma.orderDetail.findMany();
  }

  async findOne(id: string) {
    return this.prisma.orderDetail.findUnique({ where: { id } });
  }

  async update(id: string, data: any) {
    if (data.productId) {
      const productExists = await this.validateProduct(data.productId);
      if (!productExists) {
        throw new BadRequestException('El producto no existe en Inventory');
      }
    }
    return this.prisma.orderDetail.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.orderDetail.delete({ where: { id } });
  }

  private async validateProduct(productId: string): Promise<boolean> {
    try {
      const response = await axios.get(
        `http://localhost:3002/product/${productId}`,
      );
      return response.status === 200;
    } catch {
      return false;
    }
  }
}
