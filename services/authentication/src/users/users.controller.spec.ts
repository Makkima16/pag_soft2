import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { VerifyUserDto } from './dto/verify-user.dto';
import { UserEntity } from './entities/user.entity';
import { RequestVerificationCodeDto } from './dto/request-verification-code.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetNewPasswordDto } from './dto/reset-new-password.dto';

const mockUsersService = {
  createUser: jest.fn(),
  verifyUser: jest.fn(),
  requestVerificationCode: jest.fn(),
  requestPasswordResetCode: jest.fn(),
  updatePassword: jest.fn(),
  updatePasswordDirectly: jest.fn(),
};

describe('UsersController', () => {
  let controller: UsersController;
  let service: typeof mockUsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    const createUserDto: CreateUserDto = {
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      password: 'password123',
      phoneNumber: '+1234567890',
      roleId: 'roleId123',
    };

    const mockUserResult: UserEntity = {
      _id: 'id-object',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      password: 'hashedPassword',
      phoneNumber: '+1234567890',
      roleId: 'roleId123',
    } as unknown as UserEntity;

    it('should call  and return a success message', async () => {
      mockUsersService.createUser.mockResolvedValue(mockUserResult);

      const result = await controller.register(createUserDto);

      expect(result).toEqual({
        message: 'User created successfully',
        user: {
          _id: 'id-object',
          email: 'test@example.com',
          phoneNumber: '+1234567890',
          firstName: 'Test',
          lastName: 'User',
          roleId: 'roleId123',
        },
      });
      expect(service.createUser).toHaveBeenCalledTimes(1);
      expect(service.createUser).toHaveBeenCalledWith({ ...createUserDto });
    });
  });

  describe('requestVerify', () => {
    const requestVerifyDto: RequestVerificationCodeDto = {
      email: 'test@example.com',
    };

    it('should request the verification code and return a success message', async () => {
      service.requestVerificationCode.mockResolvedValue(null);

      const result = await controller.requestVerify(requestVerifyDto);

      expect(result).toEqual({
        message: 'Code was sent successfully',
      });
      expect(service.requestVerificationCode).toHaveBeenCalledWith({
        ...requestVerifyDto,
      });
    });
  });

  describe('verify', () => {
    const verifyUserDto: VerifyUserDto = {
      email: 'test@example.com',
      code: '123456',
    };

    it('should verify the user and return a success message', async () => {
      service.verifyUser.mockResolvedValue(null);

      const result = await controller.verify(verifyUserDto);

      expect(result).toEqual({
        message: 'User verified successfully',
      });
      expect(service.verifyUser).toHaveBeenCalledWith({ ...verifyUserDto });
    });
  });

  describe('changePassword', () => {
    const changePasswordDto: ChangePasswordDto = {
      email: 'test@example.com',
      oldPassword: 'oldPassword123',
      newPassword: 'newPassword456',
    };

    it('should request password change and return a success message', async () => {
      service.updatePassword.mockResolvedValue(null);

      const result = await controller.changePassword(changePasswordDto);

      expect(result).toEqual({
        message: 'Password updated successfully',
      });
      expect(service.updatePassword).toHaveBeenCalledWith({
        ...changePasswordDto,
      });
    });
  });

  describe('requestPasswordReset', () => {
    const requestPasswordResetDto: RequestVerificationCodeDto = {
      email: 'test@example.com',
    };

    it('should request a password reset code and return a success message', async () => {
      service.requestPasswordResetCode.mockResolvedValue(null);

      const result = await controller.requestPasswordReset(
        requestPasswordResetDto,
      );

      expect(result).toEqual({
        message: 'Code was sent successfully',
      });
      expect(service.requestPasswordResetCode).toHaveBeenCalledWith({
        ...requestPasswordResetDto,
      });
    });
  });

  describe('resetPassword', () => {
    const resetPasswordDto: ResetNewPasswordDto = {
      email: 'test@example.com',
      code: '123456',
      newPassword: 'newPassword456',
    };

    it('should reset the password and return a success message', async () => {
      service.updatePasswordDirectly.mockResolvedValue(null);

      const result = await controller.resetPassword(resetPasswordDto);

      expect(result).toEqual({
        message: 'Password updated successfully',
      });
      expect(service.updatePasswordDirectly).toHaveBeenCalledWith({
        ...resetPasswordDto,
      });
    });
  });
});
