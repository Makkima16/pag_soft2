import { Test, TestingModule } from '@nestjs/testing';
import { PermissionsController } from './permissions.controller';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';

const mockPermissionsService = {
  createPermission: jest.fn(),
  getPermissions: jest.fn(),
  deletePermission: jest.fn(),
};

describe('PermisionsController', () => {
  let controller: PermissionsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PermissionsController],
      providers: [
        {
          provide: PermissionsService,
          useValue: mockPermissionsService,
        },
      ],
    }).compile();

    controller = module.get<PermissionsController>(PermissionsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should call service.createPermission with dto and return result', async () => {
      const dto: CreatePermissionDto = { access: 'perm', methods: ['GET'] };
      const expected = { id: '1', name: 'perm' };
      mockPermissionsService.createPermission.mockResolvedValue(expected);
      const result = await controller.create(dto);
      expect(mockPermissionsService.createPermission).toHaveBeenCalledWith(dto);
      expect(result).toBe(expected);
    });
  });

  describe('findAll', () => {
    it('should call service.getPermissions and return result', async () => {
      const expected = [{ id: '1', name: 'perm' }];
      mockPermissionsService.getPermissions.mockResolvedValue(expected);
      const result = await controller.findAll();
      expect(mockPermissionsService.getPermissions).toHaveBeenCalled();
      expect(result).toBe(expected);
    });
  });

  describe('remove', () => {
    it('should call service.deletePermission with id and return result', async () => {
      const expected = { affected: 1 };
      mockPermissionsService.deletePermission.mockResolvedValue(expected);
      const result = await controller.remove('1');
      expect(mockPermissionsService.deletePermission).toHaveBeenCalledWith('1');
      expect(result).toBe(expected);
    });
  });
});
