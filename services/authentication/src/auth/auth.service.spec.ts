import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { UnauthorizedException } from '@nestjs/common'; // Importar excepciones necesarias

import { compare } from 'bcryptjs';
import { of } from 'rxjs';

import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import {
  createMockCacheManager,
  MockCacheManager,
} from '@test/mocks/cache-manager.mock';
import { UserEntity } from '@src/users/entities/user.entity';
import {
  createMockJwtService,
  MockJwtService,
} from '@test/mocks/jwt-service.mock';
import { JwtService } from '@nestjs/jwt';
import { HttpService } from '@nestjs/axios';

jest.mock('bcryptjs');

const mockUsersService = {
  createUser: jest.fn(),
  findByEmail: jest.fn(),
};

describe('AuthService', () => {
  let service: AuthService;

  let usersServices: typeof mockUsersService;
  let jwtService: MockJwtService;

  let mockCacheManager: MockCacheManager;
  let mockConfigService: Partial<ConfigService>;

  let mockedCompare: jest.Mock;

  const testEmail = 'test@example.com';
  const testPassword = 'password123';
  const testPhoneNumber = '+1234567890';
  const mockHashedPassword = 'hashedPassword';
  const mockHttpService = {
    post: jest.fn(),
  };
  mockHttpService.post.mockReturnValue(of({ data: {} }));

  const mockUser: UserEntity = {
    _id: {
      toHexString: jest.fn().mockReturnValue('HEXID12345'),
    },
    email: testEmail,
    password: mockHashedPassword,
    phoneNumber: testPhoneNumber,
    roleId: 'roleId123',
  } as unknown as UserEntity;

  const verificationCode = 'ABCDEF';

  beforeEach(async () => {
    mockedCompare = compare as jest.Mock;

    mockConfigService = {
      get: jest.fn((key: string) => {
        switch (key) {
          case 'GMAIL_USER':
            return 'mock_user@gmail.com';
          case 'GMAIL_PASS':
            return 'mock_password';
          case 'TWILIO_ACCOUNT_SID':
            return 'mock_sid';
          case 'TWILIO_AUTH_TOKEN':
            return 'mock_token';
          case 'TWILIO_PHONE_NUMBER':
            return '+15551234567';
          default:
            return null;
        }
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: CACHE_MANAGER, useValue: createMockCacheManager() },
        { provide: JwtService, useValue: createMockJwtService() },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: HttpService, useValue: mockHttpService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    mockCacheManager = module.get<MockCacheManager>(CACHE_MANAGER);
    usersServices = module.get(UsersService);
    jwtService = module.get<MockJwtService>(JwtService);

    jest
      .spyOn(service as any, 'generateVerificationCode')
      .mockReturnValue(verificationCode);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('should throw UnauthorizedException if user not found', async () => {
      usersServices.findByEmail.mockResolvedValue(null);

      await expect(service.login(testEmail, testPassword)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(usersServices.findByEmail).toHaveBeenCalledWith(testEmail);
    });

    it('should throw UnauthorizedException if password does not match', async () => {
      usersServices.findByEmail.mockResolvedValue(mockUser);
      mockedCompare.mockResolvedValue(false);

      await expect(service.login(testEmail, testPassword)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(usersServices.findByEmail).toHaveBeenCalledWith(testEmail);
      expect(mockedCompare).toHaveBeenCalledWith(
        testPassword,
        mockUser.password,
      );
    });

    it('should store code in cache and send email on successful login', async () => {
      usersServices.findByEmail.mockResolvedValue(mockUser);
      mockedCompare.mockResolvedValue(true);

      const result = await service.login(testEmail, testPassword);

      expect(result).toEqual({ message: 'Verification code sent to email' });

      expect(usersServices.findByEmail).toHaveBeenCalledWith(testEmail);
      expect(mockedCompare).toHaveBeenCalledWith(
        testPassword,
        mockUser.password,
      );

      expect(mockCacheManager.set).toHaveBeenCalledWith(
        `verification-code-${testEmail}`,
        verificationCode,
        expect.any(Number),
      );

      expect(mockHttpService.post).toHaveBeenCalledWith(
        `${process.env.NOTIFICATION_SERVICES}/auth/emailCode`,
        {
          email: testEmail,
          code: verificationCode,
        },
      );
    });
  });

  describe('loginWithSMS', () => {
    it('should throw UnauthorizedException if user not found', async () => {
      usersServices.findByEmail.mockResolvedValue(null);

      await expect(
        service.loginWithSMS(testEmail, testPassword),
      ).rejects.toThrow(UnauthorizedException);
      expect(usersServices.findByEmail).toHaveBeenCalledWith(testEmail);
    });

    it('should throw UnauthorizedException if password does not match', async () => {
      usersServices.findByEmail.mockResolvedValue(mockUser);
      mockedCompare.mockResolvedValue(false);

      await expect(
        service.loginWithSMS(testEmail, testPassword),
      ).rejects.toThrow(UnauthorizedException);

      expect(usersServices.findByEmail).toHaveBeenCalledWith(testEmail);
      expect(mockedCompare).toHaveBeenCalledWith(
        testPassword,
        mockUser.password,
      );
    });

    it('should throw Error if user has no phone number', async () => {
      const mockUserNoPhone = {
        ...mockUser,
        phoneNumber: null,
      };

      const { email, password } = mockUserNoPhone;

      usersServices.findByEmail.mockResolvedValue(mockUserNoPhone);
      mockedCompare.mockResolvedValue(true);

      await expect(service.loginWithSMS(email, testPassword)).rejects.toThrow(
        'This user does not have a registered phone number',
      );

      expect(mockUsersService.findByEmail).toHaveBeenCalledWith(email);
      expect(mockedCompare).toHaveBeenCalledWith(testPassword, password);
    });

    it('should store code in cache and send SMS on successful login', async () => {
      const { password } = mockUser;

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockedCompare.mockResolvedValue(true);

      const result = await service.loginWithSMS(testEmail, testPassword);

      expect(result).toEqual({ message: 'verification code sent by SMS' });
      expect(mockUsersService.findByEmail).toHaveBeenCalledWith(testEmail);
      expect(mockedCompare).toHaveBeenCalledWith(testPassword, password);

      expect(mockCacheManager.set).toHaveBeenCalledWith(
        `verification-code-${testEmail}`,
        verificationCode,
        expect.any(Number),
      );

      expect(mockHttpService.post).toHaveBeenCalledWith(
        `${process.env.NOTIFICATION_SERVICES}/auth/smsCode`,
        {
          phoneNumber: mockUser.phoneNumber,
          code: verificationCode,
        },
      );
    });
  });

  describe('verifyCode', () => {
    const correctCode = verificationCode;
    const incorrectCode = 'WRONGCODE';
    const cacheKey = `verification-code-${testEmail}`;

    it('should throw UnauthorizedException if code not found in cache', async () => {
      mockCacheManager.get!.mockResolvedValue(null);

      await expect(service.verifyCode(testEmail, correctCode)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(mockCacheManager.get).toHaveBeenCalledWith(cacheKey);
    });

    it('should throw UnauthorizedException if code does not match', async () => {
      mockCacheManager.get!.mockResolvedValue(correctCode);

      await expect(
        service.verifyCode(testEmail, incorrectCode),
      ).rejects.toThrow(UnauthorizedException);

      expect(mockCacheManager.get).toHaveBeenCalledWith(cacheKey);
      expect(mockCacheManager.del).not.toHaveBeenCalled();
    });

    it('should delete code from cache and return success if code matches', async () => {
      mockCacheManager.get!.mockResolvedValue(correctCode);

      const result = await service.verifyCode(testEmail, correctCode);

      expect(jwtService.sign).toHaveBeenCalledWith({
        email: 'test@example.com',
        roleId: 'roleId123',
        sub: 'HEXID12345',
      });
      expect(result).toEqual({ access_token: 'jwt-token-test' });
      expect(mockCacheManager.get).toHaveBeenCalledWith(cacheKey);
      expect(mockCacheManager.del).toHaveBeenCalledWith(cacheKey);
    });
  });

  describe('loginWithSMS', () => {
    it('should throw UnauthorizedException if password is incorrect', async () => {
      usersServices.findByEmail.mockResolvedValue(mockUser);
      mockedCompare.mockResolvedValue(false);
      await expect(
        service.loginWithSMS(testEmail, testPassword),
      ).rejects.toThrow('Incorrect number or password');
    });
  });

  describe('verifyCode', () => {
    it('should throw UnauthorizedException if user does not exist', async () => {
      usersServices.findByEmail.mockResolvedValue(null);
      await expect(
        service.verifyCode(testEmail, verificationCode),
      ).rejects.toThrow('The user does not exist');
    });

    it('should throw UnauthorizedException if code is invalid or expired', async () => {
      usersServices.findByEmail.mockResolvedValue(mockUser);
      (mockCacheManager.get as jest.Mock).mockResolvedValue(null);
      await expect(
        service.verifyCode(testEmail, verificationCode),
      ).rejects.toThrow('invalid code or expired');
    });

    it('should sign JWT with enabled and isVerified', async () => {
      usersServices.findByEmail.mockResolvedValue({
        ...mockUser,
        enabled: true,
        isVerified: true,
      });
      (mockCacheManager.get as jest.Mock).mockResolvedValue(verificationCode);
      const result = await service.verifyCode(testEmail, verificationCode);
      expect(jwtService.sign).toHaveBeenCalledWith(
        expect.objectContaining({
          enabled: true,
          isVerified: true,
        }),
      );
      expect(result).toHaveProperty('access_token');
    });
  });
});
