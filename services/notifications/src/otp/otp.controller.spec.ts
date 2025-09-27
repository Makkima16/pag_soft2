import { Test, TestingModule } from '@nestjs/testing';
import { OTPController } from './otp.controller';
import { OTPService } from './otp.service';

describe('AuthController', () => {
  let controller: OTPController;
  const mockAuthService = {
    sendVerificationCodeEmail: jest.fn(),
    sendVerificationCodeSMS: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OTPController],
      providers: [
        {
          provide: OTPService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<OTPController>(OTPController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call sendVerificationCodeEmail and return message', async () => {
    const response = await controller.sendCodeByEmail({
      email: 'test@example.com',
      code: 'EMAIL123',
    });

    expect(mockAuthService.sendVerificationCodeEmail).toHaveBeenCalledWith(
      'test@example.com',
      'EMAIL123',
    );
    expect(response).toEqual({ message: 'Send Code to Email' });
  });

  it('should call sendVerificationCodeSMS and return message', async () => {
    const response = await controller.sendCodeBySMS({
      phoneNumber: '+1111111111',
      code: 'SMS456',
    });

    expect(mockAuthService.sendVerificationCodeSMS).toHaveBeenCalledWith(
      '+1111111111',
      'SMS456',
    );

    expect(response).toEqual({ message: 'send Verification code' });
  });
});
