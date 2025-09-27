import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ObjectId } from 'mongodb';
import { RoleEntity } from './entity/role.entity';
import { CreateRoleDto } from './dto/create-role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
  ) {}

  async createRole(dto: CreateRoleDto) {
    const role = this.roleRepository.create(dto);
    return this.roleRepository.save(role);
  }

  async getRoles() {
    return this.roleRepository.find();
  }

  async getRoleById(id: string) {
    return this.roleRepository.findOneByOrFail({ _id: new ObjectId(id) });
  }

  async updateRole(id: string, dto: Partial<CreateRoleDto>) {
    await this.roleRepository.update(new ObjectId(id), dto);
    return this.getRoleById(id);
  }

  async deleteRole(id: string) {
    return this.roleRepository.delete(new ObjectId(id));
  }
}
