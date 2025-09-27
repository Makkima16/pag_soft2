import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient, Department } from '../../generated/prisma';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';
const prisma = new PrismaClient();

@Injectable()
export class DepartamentService {
  async create(dto: CreateDepartmentDto): Promise<Department> {
    return await prisma.department.create({ data: { ...dto } });
  }

  async findAll(): Promise<Department[]> {
    return await prisma.department.findMany();
  }

  async findOne(id: string): Promise<Department> {
    const department = await prisma.department.findUnique({ where: { id } });
    if (!department) throw new NotFoundException('Department not found');
    return department;
  }

  async update(id: string, dto: UpdateDepartmentDto): Promise<Department> {
    await this.findOne(id);
    return await prisma.department.update({ where: { id }, data: { ...dto } });
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.findOne(id);
    await prisma.department.delete({ where: { id } });
    return { deleted: true };
  }
}
