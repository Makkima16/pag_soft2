import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from './user.controller';
import { UserService } from './user.service';

describe('UserController', () => {
  let controller: UserController;
  const mockUserService = {
    sendRegisterCode: jest.fn(),
    sendRessetPassword: jest.fn(),
    sendChangePassword: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call SendRegisterCode and return message', async () => {
    const response = await controller.sendRegisterCode({
      email: 'test@example.com',
      code: '123456',
    });

    expect(mockUserService.sendRegisterCode).toHaveBeenCalledWith(
      'test@example.com',
      '123456',
    );
    expect(response).toEqual({ message: 'Send code to Email' });
  });

  it('should call sendRessetPassword and return message', async () => {
    const response = await controller.resetPassword({
      email: 'test@example.com',
      code: 'RESET123',
    });

    expect(mockUserService.sendRessetPassword).toHaveBeenCalledWith(
      'test@example.com',
      'RESET123',
    );
    expect(response).toEqual({ message: 'Send code to Email' });
  });

  it('should call sendChangePassword and return message', async () => {
    const response = await controller.changePassword({
      email: 'test@example.com',
      code: 'CHANGE456',
    });

    expect(mockUserService.sendChangePassword).toHaveBeenCalledWith(
      'test@example.com',
      'CHANGE456',
    );
    expect(response).toEqual({ message: 'Send code to Email' });
  });
});
