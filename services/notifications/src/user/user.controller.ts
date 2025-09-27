import { Body, Controller, Post } from '@nestjs/common';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('send-verification-code')
  async sendRegisterCode(@Body() body: { email: string; code: string }) {
    const { email, code } = body;
    await this.userService.sendRegisterCode(email, code);
    return {
      message: 'Code sent to Email',
    };
  }
  @Post('send-reset-password-code')
  async resetPassword(@Body() body: { email: string; code: string }) {
    const { email, code } = body;
    await this.userService.sendResetPasswordCode(email, code);
    return {
      message: 'Code sent to Email',
    };
  }

  @Post('change-password')
  async changePassword(@Body() body: { email: string; code: string }) {
    const { email, code } = body;
    await this.userService.sendChangePasswordCode(email, code);
    return {
      message: 'Code sent to Email',
    };
  }

  @Post('sendOrderConfirmation')
  async sendOrderConfirmation(
    @Body() body: { email: string; orderCode: string; trackingUrl: string },
  ) {
    const { email, orderCode, trackingUrl } = body;
    await this.userService.sendOrderConfirmationEmail(
      email,
      orderCode,
      trackingUrl,
    );
    return {
      message: 'Order confirmation email sent successfully.',
    };
  }
}
