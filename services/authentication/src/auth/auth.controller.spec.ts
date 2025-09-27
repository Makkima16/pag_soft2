/* eslint-disable @typescript-eslint/no-unused-vars */
import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthDto } from './dto/auth.dto';
import { UserEntity } from '@src/users/entities/user.entity';

const mockAuthService = {
  login: jest.fn(),
  loginWithSMS: jest.fn(),
  verifyCode: jest.fn(),
};

describe('AuthController', () => {
  let controller: AuthController;
  let service: typeof mockAuthService;

  const loggingInputs: AuthDto = {
    email: 'test@example.com',
    password: 'testingPassword',
  };

  const mockUserResult: UserEntity = {
    _id: 1,
    email: 'test@example.com',
    password: 'hashedPassword',
    phoneNumber: '+1234567890',
  } as unknown as UserEntity;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('loginWithEmail', () => {
    it.skip('should calls authService.loginWith email and return the ', () => {});
  });

  describe('login', () => {
    it('should call authService.login with email and password and return the result', async () => {
      const expectedResult = { message: 'Login code sent' };
      service.login.mockResolvedValue(expectedResult);

      const result = await controller.login(loggingInputs);
      expect(service.login).toHaveBeenCalledWith(
        loggingInputs.email,
        loggingInputs.password,
      );
      expect(result).toBe(expectedResult);
    });
  });

  describe('smsLogin', () => {
    it('should call authService.loginWithSMS with email and password and return the result', async () => {
      const expectedResult = { message: 'SMS code sent' };
      service.loginWithSMS.mockResolvedValue(expectedResult);

      const result = await controller.smsLogin(loggingInputs);
      expect(service.loginWithSMS).toHaveBeenCalledWith(
        loggingInputs.email,
        loggingInputs.password,
      );
      expect(result).toBe(expectedResult);
    });
  });

  describe('verify', () => {
    it('should call authService.verifyCode with email and code and return the result', async () => {
      const verifyCodeData = { email: 'test@example.com', code: '123456' };
      const expectedResult = { token: 'jwt-token' };
      service.verifyCode.mockResolvedValue(expectedResult);

      const result = await controller.verify(verifyCodeData);
      expect(service.verifyCode).toHaveBeenCalledWith(
        verifyCodeData.email,
        verifyCodeData.code,
      );
      expect(result).toBe(expectedResult);
    });
  });
});
