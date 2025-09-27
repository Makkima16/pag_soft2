import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { MailService } from 'src/mail/mail.service';

describe('UserService', () => {
  let service: UserService;

  const mockMailerService = {
    sendMail: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: MailService,
          useValue: mockMailerService,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should send register code email', async () => {
    await service.sendRegisterCode('test@example.com', '123456');

    expect(mockMailerService.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'test@example.com',
        subject: 'Registro de Usuario',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        html: expect.stringContaining('123456'),
      }),
    );
  });

  it('should send change password email', async () => {
    await service.sendChangePasswordCode('test@example.com', 'ABCDEF');

    expect(mockMailerService.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'test@example.com',
        subject: 'Cambio de Contraseña',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        html: expect.stringContaining('ABCDEF'),
      }),
    );
  });

  it('should send reset password email with correct link', async () => {
    process.env.PORT = 'http://localhost:3000';

    await service.sendResetPasswordCode('test@example.com', 'XYZ123');

    expect(mockMailerService.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'test@example.com',
        subject: 'Cambio de Contraseña',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        html: expect.stringContaining(
          'http://localhost:3000/api/v1/users/reset-password?email=test@example.com&code=XYZ123',
        ),
      }),
    );
  });
});
