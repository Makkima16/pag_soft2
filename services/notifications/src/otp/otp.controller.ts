import { Controller, Post, Body } from '@nestjs/common';
import { OTPService } from './otp.service';

@Controller('otp')
export class OTPController {
  constructor(private readonly otpService: OTPService) {}

  @Post('email')
  async sendCodeByEmail(@Body() body: { email: string; code: string }) {
    const { email, code } = body;
    await this.otpService.sendByEmail(email, code);

    return {
      message: 'Code sent to Email',
    };
  }

  @Post('sms')
  async sendCodeBySMS(@Body() body: { phoneNumber: string; code: string }) {
    const { phoneNumber, code } = body;
    await this.otpService.sendBySMS(phoneNumber, code);
    return {
      message: 'Code sent to SMS',
    };
  }
}
