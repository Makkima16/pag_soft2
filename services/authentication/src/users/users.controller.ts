import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Get,
  Param,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { VerifyUserDto } from './dto/verify-user.dto';
import { RequestVerificationCodeDto } from './dto/request-verification-code.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetNewPasswordDto } from './dto/reset-new-password.dto';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register')
  @ApiResponse({ status: 201, description: 'User created successfully.' })
  @ApiResponse({ status: 400, description: 'Email already exists.' })
  async register(@Body() createUser: CreateUserDto) {
    const createdUser = await this.usersService.createUser(createUser);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...userData } = createdUser;

    return {
      message: 'User created successfully',
      user: userData,
    };
  }

  @Post('request-code')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: HttpStatus.OK, description: 'User verified' })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'User already verified',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found' })
  async requestVerify(@Body() codeRequest: RequestVerificationCodeDto) {
    await this.usersService.requestVerificationCode(codeRequest);

    return {
      message: 'Code was sent successfully',
    };
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: HttpStatus.OK, description: 'User verified' })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'User already verified',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'User without verification code',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid or expired code',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found' })
  async verify(@Body() verifyUserDto: VerifyUserDto) {
    await this.usersService.verifyUser(verifyUserDto);

    return {
      message: 'User verified successfully',
    };
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: "The passwords doesn't match",
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found' })
  async changePassword(@Body() changePasswordData: ChangePasswordDto) {
    await this.usersService.updatePassword(changePasswordData);

    return {
      message: 'Password updated successfully',
    };
  }

  @Get('role/:roleName')
  @ApiResponse({ status: HttpStatus.OK, description: 'Users found' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Role not found' })
  async getUsersByRole(@Param('roleName') roleName: string) {
    const users = await this.usersService.findByRoleName(roleName);
    return {
      message: 'Users retrieved successfully',
      users,
    };
  }

  @Post('request-password-reset')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: HttpStatus.OK, description: 'Reset code sent' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found' })
  async requestPasswordReset(@Body() codeRequest: RequestVerificationCodeDto) {
    await this.usersService.requestPasswordResetCode(codeRequest);

    return {
      message: 'Reset code sent',
    };
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: "The code doesn't exist or is invalid",
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found' })
  async resetPassword(@Body() resetPasswordData: ResetNewPasswordDto) {
    await this.usersService.updatePasswordDirectly(resetPasswordData);

    return {
      message: 'Password reset successfully',
    };
  }

  @Get()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Users retrieved successfully',
  })
  async findAll() {
    const users = await this.usersService.findAll();
    return {
      message: 'Users retrieved successfully',
      users,
    };
  }

  @Post('role')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Role name returned successfully' })
  @ApiResponse({ status: 404, description: 'User or role not found' })
  async getUserRole(@Body() body: { email: string }) {
    const role = await this.usersService.getUserRoleByEmail(body.email);
    return { role };
  }

  @Get(':id')
  @ApiResponse({ status: HttpStatus.OK, description: 'User found' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found' })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid ID format',
  })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Get('deliver')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Deliver users retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Role not found or no users found for role',
  })
  async findDeliverUsers() {
    const users = await this.usersService.findByRoleName('deliver');
    return {
      message: 'Deliver users retrieved successfully',
      users,
    };
  }

  @Post('details')
  @HttpCode(HttpStatus.OK)
  @ApiResponse({
    status: 200,
    description: 'User full name and role returned successfully',
  })
  @ApiResponse({ status: 404, description: 'User or role not found' })
  async getUserDetails(@Body() body: { email: string }) {
    const userData = await this.usersService.getUserRoleByEmail(body.email);

    return userData;
  }
}
