import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { ConfigService } from '@nestjs/config';
import {
  createMockRepository,
  MockRepository,
} from '@test/mocks/repository.mock';
import { UserEntity } from './entities/user.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { compare, hash } from 'bcryptjs';
import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { CreateUserDto } from './dto/create-user.dto';
import {
  createMockCacheManager,
  MockCacheManager,
} from '@test/mocks/cache-manager.mock';
import { VerifyUserDto } from './dto/verify-user.dto';
import { RequestVerificationCodeDto } from './dto/request-verification-code.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetNewPasswordDto } from './dto/reset-new-password.dto';
import { RoleEntity } from '../roles/entity/role.entity';
import * as SentryCore from '@sentry/core';
import { ObjectId } from 'mongodb';
import { HttpService } from '@nestjs/axios';
import { of } from 'rxjs';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('UsersService', () => {
  let service: UsersService;
  let repository: MockRepository<UserEntity>;

  let mockedHash: jest.Mock;
  let mockedCompare: jest.Mock;

  let mockCacheManager: MockCacheManager;
  const mockHttpService = {
    post: jest.fn(),
  };
  mockHttpService.post.mockReturnValue(of({ data: {} }));

  beforeEach(async () => {
    mockedHash = hash as jest.Mock;
    mockedCompare = compare as jest.Mock;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        ConfigService,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: createMockRepository<UserEntity>(),
        },
        {
          provide: CACHE_MANAGER,
          useValue: createMockCacheManager(),
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              switch (key) {
                case 'GMAIL_USER':
                  return 'test@gmail.com';
                case 'GMAIL_PASS':
                  return 'testpassword';
                default:
                  return null;
              }
            }),
          },
        },
        {
          provide: getRepositoryToken(RoleEntity),
          useValue: createMockRepository<RoleEntity>(),
        },
        { provide: HttpService, useValue: mockHttpService },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get<MockRepository<UserEntity>>(
      getRepositoryToken(UserEntity),
    );
    mockCacheManager = module.get<MockCacheManager>(CACHE_MANAGER);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
    expect(repository).toBeDefined();
  });

  describe('createUser', () => {
    const email = 'test@example.com';
    const password = 'password123';
    const phoneNumber = '+1234567890';
    const mockHashedPassword = 'mockedHashedPassword123';
    const validRoleId = '507f1f77bcf86cd799439011';

    const createUserDto: CreateUserDto = {
      email,
      firstName: 'Test',
      lastName: 'User',
      password,
      phoneNumber,
      roleId: validRoleId,
    };

    it('should create and return a user if email does not exist', async () => {
      const mockUserEntity = {
        email,
        firstName: 'Test',
        lastName: 'User',
        password: mockHashedPassword,
        phoneNumber,
        roleId: validRoleId,
        id: 1,
      };

      repository.findOne!.mockResolvedValue(null);
      mockedHash.mockResolvedValue(mockHashedPassword);
      repository.create!.mockReturnValue(mockUserEntity);
      repository.save!.mockResolvedValue(mockUserEntity);
      // Mock roleRepository.findOne to return a valid role
      const mockRole = { _id: validRoleId, name: 'TestRole' };
      service['roleRepository'].findOne = jest.fn().mockResolvedValue(mockRole);

      const result = await service.createUser(createUserDto);

      expect(result).toEqual(mockUserEntity);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { email },
      });
      expect(mockedHash).toHaveBeenCalledWith(password, 10);
      expect(repository.create).toHaveBeenCalledWith({
        email,
        firstName: 'Test',
        lastName: 'User',
        password: mockHashedPassword,
        phoneNumber,
        roleId: validRoleId,
      });
      expect(repository.save).toHaveBeenCalledWith(mockUserEntity);
      expect(mockCacheManager.set).toHaveBeenCalledWith(
        expect.stringContaining(email),
        expect.any(String),
        expect.any(Number),
      );

      expect(mockHttpService.post).toHaveBeenCalledWith(
        `${process.env.NOTIFICATION_SERVICES}/user/sendRegisterCode`,
        {
          email,
          code: expect.any(String) as string,
        },
      );
    });

    it('should throw an bad request exception if the email exists', async () => {
      const mockUserEntity = {
        email,
        password: mockHashedPassword,
        phoneNumber,
        id: 1,
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);

      await expect(service.createUser(createUserDto)).rejects.toThrow(
        BadRequestException,
      );

      await expect(service.createUser(createUserDto)).rejects.toThrow(
        'This email is already registered',
      );
    });

    it('should throw BadRequestException if email is already registered', async () => {
      const dto: Partial<CreateUserDto> = { email: 'test@example.com' };
      const userEntity: Partial<UserEntity> = {
        _id: new ObjectId('507f1f77bcf86cd799439011'),
        email: 'test@example.com',
      };
      jest
        .spyOn(service['userRepository'], 'findOne')
        .mockResolvedValue(userEntity as UserEntity);
      await expect(service.createUser(dto as CreateUserDto)).rejects.toThrow(
        'This email is already registered',
      );
    });
    it('should throw BadRequestException if roleId is provided but not found', async () => {
      const dto: Partial<CreateUserDto> & { roleId: string } = {
        email: 'test@example.com',
        password: 'a',
        roleId: '123456789012345678901234',
      };
      jest.spyOn(service['userRepository'], 'findOne').mockResolvedValue(null);
      jest.spyOn(service['roleRepository'], 'findOne').mockResolvedValue(null);
      await expect(service.createUser(dto as CreateUserDto)).rejects.toThrow(
        'Role not found',
      );
    });
    it('should throw BadRequestException if no default driver role available', async () => {
      const dto: Partial<CreateUserDto> = {
        email: 'test@example.com',
        password: 'a',
      };
      jest.spyOn(service['userRepository'], 'findOne').mockResolvedValue(null);
      jest
        .spyOn(service['roleRepository'], 'findOne')
        .mockResolvedValueOnce(null);
      await expect(service.createUser(dto as CreateUserDto)).rejects.toThrow(
        'No default driver role available',
      );
    });
  });

  describe('requestVerificationCode', () => {
    const email = 'test@example.com';

    const requestVerificationCode: RequestVerificationCodeDto = {
      email,
    };

    it('should set is verified if the user has the correct code', async () => {
      const mockUserEntity = {
        _id: 'userId',
        email,
        isVerified: false,
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);

      await service.requestVerificationCode(requestVerificationCode);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { email },
      });
      expect(mockCacheManager.set).toHaveBeenCalledWith(
        expect.stringContaining(email),
        expect.any(String),
        expect.any(Number),
      );
    });

    it('should throw an bad request exception if the user is not found', async () => {
      repository.findOne!.mockResolvedValue(null);

      await expect(
        service.requestVerificationCode(requestVerificationCode),
      ).rejects.toThrow(NotFoundException);

      await expect(
        service.requestVerificationCode(requestVerificationCode),
      ).rejects.toThrow('User not found');
    });

    it('should throw an bad request exception if the user is verified', async () => {
      const mockUserEntity = {
        isVerified: true,
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);

      await expect(
        service.requestVerificationCode(requestVerificationCode),
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.requestVerificationCode(requestVerificationCode),
      ).rejects.toThrow('User already verified');
    });
  });

  describe('verifyUser', () => {
    const email = 'test@example.com';
    const phoneNumber = '+1234567890';
    const mockHashedPassword = 'mockedHashedPassword123';

    const verifyUserDto: VerifyUserDto = {
      email,
      code: '123456',
    };

    it('should set is verified if the user has the correct code', async () => {
      const mockUserEntity = {
        _id: 'userId',
        email,
        password: mockHashedPassword,
        phoneNumber,
        isVerified: false,
        id: 1,
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);
      mockCacheManager.get!.mockResolvedValue(verifyUserDto.code);
      repository.update!.mockReturnValue(null);

      const result = await service.verifyUser(verifyUserDto);

      expect(result).toBeNull();
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { email },
      });
      expect(repository.update).toHaveBeenCalledWith('userId', {
        isVerified: true,
      });
      expect(mockCacheManager.get).toHaveBeenCalledWith(
        expect.stringContaining(email),
      );
      expect(mockCacheManager.del).toHaveBeenCalledWith(
        expect.stringContaining(email),
      );
    });

    it('should throw an bad request exception if the user is not found', async () => {
      repository.findOne!.mockResolvedValue(null);

      await expect(service.verifyUser(verifyUserDto)).rejects.toThrow(
        NotFoundException,
      );

      await expect(service.verifyUser(verifyUserDto)).rejects.toThrow(
        'User not found',
      );
    });

    it('should throw an bad request exception if the user is verified', async () => {
      const mockUserEntity = {
        isVerified: true,
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);

      await expect(service.verifyUser(verifyUserDto)).rejects.toThrow(
        BadRequestException,
      );

      await expect(service.verifyUser(verifyUserDto)).rejects.toThrow(
        'User already verified',
      );
    });

    it('should throw an bad request exception if the user is verified', async () => {
      const mockUserEntity = {
        isVerified: false,
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);
      mockCacheManager.get!.mockResolvedValue(null);

      await expect(service.verifyUser(verifyUserDto)).rejects.toThrow(
        UnauthorizedException,
      );

      await expect(service.verifyUser(verifyUserDto)).rejects.toThrow(
        'No code found for this email',
      );
    });

    it('should throw an bad request exception if the user is verified', async () => {
      const mockUserEntity = {
        isVerified: false,
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);
      mockCacheManager.get!.mockResolvedValue('OTHER_CODE');

      await expect(service.verifyUser(verifyUserDto)).rejects.toThrow(
        UnauthorizedException,
      );

      await expect(service.verifyUser(verifyUserDto)).rejects.toThrow(
        'Invalid verification code',
      );
    });
  });

  describe('updatePassword', () => {
    const email = 'test@example.com';
    const oldPassword = 'password123';
    const newPassword = 'password456';
    const phoneNumber = '+1234567890';
    const mockHashedPassword = 'mockedHashedPassword123';
    const mockHashedNewPassword = 'mockedHashedPassword456';

    const updatePassword: ChangePasswordDto = {
      email,
      oldPassword,
      newPassword,
    };

    it('should update the user password', async () => {
      const mockUserEntity = {
        email,
        password: mockHashedPassword,
        phoneNumber,
        _id: 'id-object',
      };

      const { _id, password } = mockUserEntity;

      repository.findOne!.mockResolvedValue(mockUserEntity);
      mockedCompare.mockResolvedValue(true);
      mockedHash.mockResolvedValue(mockHashedNewPassword);

      await service.updatePassword(updatePassword);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { email },
      });
      expect(mockedCompare).toHaveBeenCalledWith(oldPassword, password);
      expect(repository.update).toHaveBeenCalledWith(_id, {
        password: mockHashedNewPassword,
      });
    });

    it('should throw a not found exception if the user does not exists', async () => {
      repository.findOne!.mockResolvedValue(null);

      await expect(service.updatePassword(updatePassword)).rejects.toThrow(
        NotFoundException,
      );

      await expect(service.updatePassword(updatePassword)).rejects.toThrow(
        'User not found',
      );
    });

    it('should throw an bad request exception if the email exists', async () => {
      const mockUserEntity = {
        email,
        password: mockHashedPassword,
        phoneNumber,
        _id: 'id-object',
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);
      mockedCompare.mockResolvedValue(false);

      await expect(service.updatePassword(updatePassword)).rejects.toThrow(
        UnauthorizedException,
      );

      await expect(service.updatePassword(updatePassword)).rejects.toThrow(
        "The passwords doesn't match",
      );
    });
  });

  describe('findByEmail', () => {
    const email = 'test@test.com';
    const password = 'hashedPassword';
    const phoneNumber = '+1234567890';
    it('should return a user if found', async () => {
      const mockUserEntity = {
        email,
        password,
        phoneNumber,
        id: 1,
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);

      const result = await service.findByEmail(email);

      expect(result).toEqual(mockUserEntity);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { email },
      });
    });
  });

  describe('findByPhoneNumber', () => {
    const email = 'test@test.com';
    const password = 'hashedPassword';
    const phoneNumber = '+1234567890';

    it('should return a user if found', async () => {
      const mockUserEntity = {
        email,
        password,
        phoneNumber,
        id: 1,
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);

      const result = await service.findByPhoneNumber(phoneNumber);

      expect(result).toEqual(mockUserEntity);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { phoneNumber },
      });
    });
  });

  describe('requestPasswordResetCode', () => {
    const email = 'test@example.com';

    const requestVerificationCode: RequestVerificationCodeDto = {
      email,
    };

    it('should send a password reset code if the user exists', async () => {
      const mockUserEntity = {
        _id: 'userId',
        email,
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);

      await service.requestPasswordResetCode(requestVerificationCode);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { email },
      });
      expect(mockCacheManager.set).toHaveBeenCalledWith(
        expect.stringContaining(email),
        expect.any(String),
        expect.any(Number),
      );
    });

    it('should throw a not found exception if the user does not exist', async () => {
      repository.findOne!.mockResolvedValue(null);

      await expect(
        service.requestPasswordResetCode(requestVerificationCode),
      ).rejects.toThrow(NotFoundException);

      await expect(
        service.requestPasswordResetCode(requestVerificationCode),
      ).rejects.toThrow('User not found');
    });
  });

  describe('updatePasswordDirectly', () => {
    const email = 'test@example.com';
    const code = '123456';
    const newPassword = 'newPassword456';
    const mockHashedNewPassword = 'mockedHashedNewPassword456';

    const resetPasswordDto: ResetNewPasswordDto = {
      email,
      code,
      newPassword,
    } as ResetNewPasswordDto;

    it('should update the password if the code is valid', async () => {
      const mockUserEntity = {
        _id: 'userId',
        email,
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);
      mockCacheManager.get!.mockResolvedValue(code);
      mockedHash.mockResolvedValue(mockHashedNewPassword);

      await service.updatePasswordDirectly(resetPasswordDto);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { email },
      });
      expect(mockCacheManager.get).toHaveBeenCalledWith(
        expect.stringContaining(email),
      );
      expect(repository.update).toHaveBeenCalledWith('userId', {
        password: mockHashedNewPassword,
      });
    });

    it('should throw a not found exception if the user does not exist', async () => {
      repository.findOne!.mockResolvedValue(null);

      await expect(
        service.updatePasswordDirectly(resetPasswordDto),
      ).rejects.toThrow(NotFoundException);

      await expect(
        service.updatePasswordDirectly(resetPasswordDto),
      ).rejects.toThrow('User not found');
    });

    it('should throw a bad request exception if the code is invalid', async () => {
      const mockUserEntity = {
        _id: 'userId',
        email,
      };

      repository.findOne!.mockResolvedValue(mockUserEntity);
      mockCacheManager.get!.mockResolvedValue('INVALID_CODE');

      await expect(
        service.updatePasswordDirectly(resetPasswordDto),
      ).rejects.toThrow(UnauthorizedException);

      await expect(
        service.updatePasswordDirectly(resetPasswordDto),
      ).rejects.toThrow('Invalid code');
    });

    it('should log error if cacheManager.del throws', async () => {
      const resetPasswordDto = {
        email: 'test@example.com',
        code: '123',
        newPassword: 'newpass',
      };
      const mockUserEntity = { _id: 'userId', email: 'test@example.com' };
      repository.findOne!.mockResolvedValue(mockUserEntity);
      mockCacheManager.get!.mockResolvedValue('123');
      const delError = new Error('fail');
      jest.spyOn(mockCacheManager, 'del').mockRejectedValue(delError);
      mockedHash.mockResolvedValue('hashed');
      const loggerSpy = jest
        .spyOn(SentryCore.logger, 'error')
        .mockImplementation();
      await service.updatePasswordDirectly(resetPasswordDto);
      expect(loggerSpy).toHaveBeenCalledWith(
        'Error deleting verification code from cache:',
        delError,
      );
    });
  });
});
