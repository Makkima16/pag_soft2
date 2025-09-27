import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient, Purchase } from '../../generated/prisma';
import { CreatePurchaseDto, UpdatePurchaseDto } from './dto/purchase.dto';
const prisma = new PrismaClient();

@Injectable()
export class PurchaseService {
  async create(dto: CreatePurchaseDto): Promise<Purchase> {
    return await prisma.purchase.create({ data: { ...dto } });
  }

  async findAll(): Promise<Purchase[]> {
    return await prisma.purchase.findMany();
  }

  async findOne(id: string): Promise<Purchase> {
    const purchase = await prisma.purchase.findUnique({ where: { id } });
    if (!purchase) throw new NotFoundException('Purchase not found');
    return purchase;
  }

  async update(id: string, dto: UpdatePurchaseDto): Promise<Purchase> {
    await this.findOne(id);
    return await prisma.purchase.update({ where: { id }, data: { ...dto } });
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.findOne(id);
    await prisma.purchase.delete({ where: { id } });
    return { deleted: true };
  }
}
