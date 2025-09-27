import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient, Provider } from '../../generated/prisma';
import { CreateProviderDto, UpdateProviderDto } from './dto/provider.dto';
const prisma = new PrismaClient();

@Injectable()
export class ProviderService {
  async create(dto: CreateProviderDto): Promise<Provider> {
    return await prisma.provider.create({ data: { ...dto } });
  }

  async findAll(): Promise<Provider[]> {
    return await prisma.provider.findMany();
  }

  async findOne(id: string): Promise<Provider> {
    const provider = await prisma.provider.findUnique({ where: { id } });
    if (!provider) throw new NotFoundException('Provider not found');
    return provider;
  }

  async update(id: string, dto: UpdateProviderDto): Promise<Provider> {
    await this.findOne(id);
    return await prisma.provider.update({ where: { id }, data: { ...dto } });
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.findOne(id);
    await prisma.provider.delete({ where: { id } });
    return { deleted: true };
  }
}
