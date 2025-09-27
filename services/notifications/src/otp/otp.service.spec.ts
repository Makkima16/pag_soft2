import { Test, TestingModule } from '@nestjs/testing';
import { OTPService } from './otp.service';
import { Twilio } from 'twilio';
import { MailService } from 'src/mail/mail.service';

jest.mock('twilio');
interface MockTwilio {
  messages: {
    create: jest.Mock;
  };
}
describe('OTPService', () => {
  let service: OTPService;
  let mockTwilioInstance: MockTwilio;

  const mockMailerService = {
    sendMail: jest.fn(),
  };

  beforeEach(async () => {
    mockTwilioInstance = {
      messages: {
        create: jest.fn(),
      },
    };

    (Twilio as jest.Mock).mockImplementation((): any => mockTwilioInstance); // Especificamos el tipo de retorno ': any'

    process.env.TWILIO_ACCOUNT_SID = 'fakeSID';
    process.env.TWILIO_AUTH_TOKEN = 'fakeTOKEN';
    process.env.TWILIO_PHONE_NUMBER = '+1234567890';

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OTPService,
        {
          provide: MailService,
          useValue: mockMailerService,
        },
      ],
    }).compile();

    service = module.get<OTPService>(OTPService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should send verification email', async () => {
    await service.sendByEmail('test@example.com', 'ABC123');

    expect(mockMailerService.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'test@example.com',
        subject: 'Inicio de Sesion',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        html: expect.stringContaining('ABC123'),
      }),
    );
  });

  it('should send SMS with code', async () => {
    await service.sendBySMS('+1111111111', 'XYZ789');

    expect(mockTwilioInstance.messages.create).toHaveBeenCalledWith({
      body: 'Your Verification code is XYZ789',
      from: '+1234567890',
      to: '+1111111111',
    });
  });
});
