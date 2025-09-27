import { Test, TestingModule } from '@nestjs/testing';
import { RolesService } from './roles.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RoleEntity } from './entity/role.entity';
import { Repository } from 'typeorm';
import { CreateRoleDto } from './dto/create-role.dto';
import { ObjectId } from 'mongodb';

describe('RolesService', () => {
  let service: RolesService;
  let repo: Repository<RoleEntity>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesService,
        {
          provide: getRepositoryToken(RoleEntity),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<RolesService>(RolesService);
    repo = module.get<Repository<RoleEntity>>(getRepositoryToken(RoleEntity));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a role', async () => {
    const dto: CreateRoleDto = { name: 'admin', description: 'Admin role' };
    const mockId = new ObjectId('507f1f77bcf86cd799439011');
    jest.spyOn(repo, 'create').mockReturnValue(dto as unknown as RoleEntity);
    jest
      .spyOn(repo, 'save')
      .mockResolvedValue({ ...dto, _id: mockId } as RoleEntity);
    const result = await service.createRole(dto);
    expect(result).toEqual({ ...dto, _id: mockId });
  });

  it('should get all roles', async () => {
    const mockId = new ObjectId('507f1f77bcf86cd799439011');
    const roles: RoleEntity[] = [
      {
        name: 'admin',
        _id: mockId,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as RoleEntity,
    ];
    jest.spyOn(repo, 'find').mockResolvedValue(roles);
    const result = await service.getRoles();
    expect(result).toEqual(roles);
  });

  it('should get a role by id', async () => {
    const mockId = new ObjectId('507f1f77bcf86cd799439011');
    const role: RoleEntity = {
      _id: mockId,
      name: 'admin',
      createdAt: new Date(),
      updatedAt: new Date(),
    } as RoleEntity;
    jest.spyOn(repo, 'findOneByOrFail').mockResolvedValue(role);
    const result = await service.getRoleById(mockId.toHexString());
    expect(repo['findOneByOrFail']).toHaveBeenCalledWith({ _id: mockId });
    expect(result).toEqual(role);
  });

  it('should update a role', async () => {
    const mockId = new ObjectId('507f1f77bcf86cd799439011');
    const updated: RoleEntity = {
      _id: mockId,
      name: 'updated',
      createdAt: new Date(),
      updatedAt: new Date(),
    } as RoleEntity;
    jest
      .spyOn(repo, 'update')
      .mockResolvedValue({ raw: {}, affected: 1, generatedMaps: [] });
    jest.spyOn(service, 'getRoleById').mockResolvedValue(updated);
    const result = await service.updateRole(mockId.toHexString(), {
      name: 'updated',
    });
    expect(repo['update']).toHaveBeenCalledWith(mockId, { name: 'updated' });
    expect(result).toEqual(updated);
  });

  it('should delete a role', async () => {
    const mockId = new ObjectId('507f1f77bcf86cd799439011');
    const delResult = { raw: {}, affected: 1 };
    jest.spyOn(repo, 'delete').mockResolvedValue(delResult);
    const result = await service.deleteRole(mockId.toHexString());
    expect(repo['delete']).toHaveBeenCalledWith(mockId);
    expect(result).toEqual(delResult);
  });
});
