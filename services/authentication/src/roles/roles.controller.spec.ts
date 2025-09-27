import { Test, TestingModule } from '@nestjs/testing';
import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';
import { RoleEntity } from './entity/role.entity';
import { DeleteResult } from 'typeorm';
import { CreateRoleDto } from './dto/create-role.dto';
import { ObjectId } from 'mongodb';

describe('RolesController', () => {
  let controller: RolesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RolesController],
      providers: [
        {
          provide: RolesService,
          useValue: {
            createRole: jest.fn(),
            getRoles: jest.fn(),
            getRoleById: jest.fn(),
            updateRole: jest.fn(),
            deleteRole: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<RolesController>(RolesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call service.createRole with dto and return result', async () => {
      const service = controller['rolesService'];
      const dto: CreateRoleDto = { name: 'role' };
      const expected: RoleEntity = {
        _id: new ObjectId('507f1f77bcf86cd799439011'),
        name: 'role',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as RoleEntity;
      jest.spyOn(service, 'createRole').mockResolvedValue(expected);
      const result = await controller.create(dto);
      expect(service['createRole']).toHaveBeenCalledWith(dto);
      expect(result).toBe(expected);
    });
  });

  describe('findAll', () => {
    it('should call service.getRoles and return result', async () => {
      const service = controller['rolesService'];
      const expected: RoleEntity[] = [
        {
          _id: new ObjectId('507f1f77bcf86cd799439011'),
          name: 'role',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];
      jest.spyOn(service, 'getRoles').mockResolvedValue(expected);
      const result = await controller.findAll();
      expect(service['getRoles']).toHaveBeenCalled();
      expect(result).toBe(expected);
    });
  });

  describe('findOne', () => {
    it('should call service.getRoleById with id and return result', async () => {
      const service = controller['rolesService'];
      const expected: RoleEntity = {
        _id: new ObjectId('507f1f77bcf86cd799439011'),
        name: 'role',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      jest.spyOn(service, 'getRoleById').mockResolvedValue(expected);
      const result = await controller.findOne('1');
      expect(service['getRoleById']).toHaveBeenCalledWith('1');
      expect(result).toBe(expected);
    });
  });

  describe('update', () => {
    it('should call service.updateRole with id and dto and return result', async () => {
      const service = controller['rolesService'];
      const dto: CreateRoleDto = { name: 'updated' };
      const expected: RoleEntity = {
        _id: new ObjectId('507f1f77bcf86cd799439011'),
        name: 'updated',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as RoleEntity;
      jest.spyOn(service, 'updateRole').mockResolvedValue(expected);
      const result = await controller.update('1', dto);
      expect(service['updateRole']).toHaveBeenCalledWith('1', dto);
      expect(result).toBe(expected);
    });
  });

  describe('remove', () => {
    it('should call service.deleteRole with id and return result', async () => {
      const service = controller['rolesService'];
      const expected: DeleteResult = { raw: {}, affected: 1 };
      jest.spyOn(service, 'deleteRole').mockResolvedValue(expected);
      const result = await controller.remove('1');
      expect(service['deleteRole']).toHaveBeenCalledWith('1');
      expect(result).toBe(expected);
    });
  });
});
