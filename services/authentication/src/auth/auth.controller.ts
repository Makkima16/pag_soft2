import { Controller, Post, Body, HttpStatus, HttpCode } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto } from './dto/auth.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login/email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Request a login and send verification code in email',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The code has been sent to the user email.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized (Invalid credentials).',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request (User has no phone number).',
  })
  login(@Body() loginInputs: AuthDto) {
    const { email, password } = loginInputs;

    return this.authService.login(email, password);
  }

  @Post('login/sms')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Request a login and send verification code in sms',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The code has been sent to the user phone number.',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized (Invalid credentials).',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request (User has no phone number).',
  })
  smsLogin(@Body() loginInputs: AuthDto) {
    const { email, password } = loginInputs;

    return this.authService.loginWithSMS(email, password);
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in a user' })
  @ApiResponse({
    status: 200,
    description: 'Login successful, returns JWT token.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized (Invalid credentials).',
  })
  verify(@Body() verifyCodeData: VerifyCodeDto) {
    const { email, code } = verifyCodeData;

    return this.authService.verifyCode(email, code);
  }
}
