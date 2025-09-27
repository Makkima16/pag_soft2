import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient, City } from '../../generated/prisma';
import { CreateCityDto, UpdateCityDto } from './dto/city.dto';
const prisma = new PrismaClient();

@Injectable()
export class CityService {
  async create(dto: CreateCityDto): Promise<City> {
    return await prisma.city.create({ data: { ...dto } });
  }

  async findAll(): Promise<City[]> {
    return await prisma.city.findMany();
  }

  async findOne(id: string): Promise<City> {
    const city = await prisma.city.findUnique({ where: { id } });
    if (!city) throw new NotFoundException('City not found');
    return city;
  }

  async update(id: string, dto: UpdateCityDto): Promise<City> {
    await this.findOne(id);
    return await prisma.city.update({ where: { id }, data: { ...dto } });
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.findOne(id);
    await prisma.city.delete({ where: { id } });
    return { deleted: true };
  }
}
