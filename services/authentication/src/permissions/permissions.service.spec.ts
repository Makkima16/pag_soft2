import { Test, TestingModule } from '@nestjs/testing';
import { PermissionsService } from './permissions.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PermissionEntity } from './entity/permission.entity';
import { Repository } from 'typeorm';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { ObjectId } from 'mongodb';

describe('PermissionsService', () => {
  let service: PermissionsService;
  let repo: Repository<PermissionEntity>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PermissionsService,
        {
          provide: getRepositoryToken(PermissionEntity),
          useClass: Repository,
        },
      ],
    }).compile();

    service = module.get<PermissionsService>(PermissionsService);
    repo = module.get<Repository<PermissionEntity>>(
      getRepositoryToken(PermissionEntity),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a permission', async () => {
    const dto: CreatePermissionDto = { access: '/test', methods: ['GET'] };
    const expected: PermissionEntity = {
      _id: new ObjectId('507f1f77bcf86cd799439011'),
      access: '/test',
      methods: ['GET'],
    };
    jest
      .spyOn(repo, 'create')
      .mockReturnValue(dto as unknown as PermissionEntity);
    jest.spyOn(repo, 'save').mockResolvedValue(expected);
    const result = await service.createPermission(dto);
    expect(result).toEqual(expected);
  });

  it('should get all permissions', async () => {
    const expected: PermissionEntity[] = [
      {
        _id: new ObjectId('507f1f77bcf86cd799439011'),
        access: '/a',
        methods: ['GET'],
      },
    ];
    jest.spyOn(repo, 'find').mockResolvedValue(expected);
    const result = await service.getPermissions();
    expect(result).toBe(expected);
  });

  it('should delete a permission', async () => {
    const deleteResult = { raw: {}, affected: 1 };
    jest.spyOn(repo, 'delete').mockResolvedValue(deleteResult);
    const result = await service.deletePermission('1');
    expect(result).toEqual(deleteResult);
  });
});
