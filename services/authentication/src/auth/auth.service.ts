import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { compare } from 'bcryptjs';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { JwtService } from '@nestjs/jwt';
import { JwtPayloadType } from './types/jwt-payload.type';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { generateOTPCacheKey } from '@src/common/cache/cache.utils';
import { customAlphabet } from 'nanoid';

const VERIFICATION_CODE_TTL = 1000 * 60 * 5;

@Injectable()
export class AuthService {
  private readonly notificationsUrl: string;

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly httpService: HttpService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private readonly configService: ConfigService,
  ) {
    this.notificationsUrl = this.configService.get<string>(
      'NOTIFICATIONS_SERVICE_API_URL',
      'http://localhost:3001',
    );
  }

  private generateVerificationCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

    const nanoid = customAlphabet(chars, 6);

    return nanoid();
  }

  async login(email: string, password: string): Promise<{ message: string }> {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Incorrect email or password');
    }

    const passwordValid = await compare(password, user.password);

    if (!passwordValid) {
      throw new UnauthorizedException('Incorrect email or password');
    }

    const verificationCode = this.generateVerificationCode();
    await this.cacheManager.set(
      generateOTPCacheKey(email),
      verificationCode,
      VERIFICATION_CODE_TTL,
    );

    await lastValueFrom(
      this.httpService.post(`${this.notificationsUrl}/otp/email`, {
        email,
        code: verificationCode,
      }),
    );

    return { message: 'Verification code sent to email' };
  }

  async loginWithSMS(
    email: string,
    password: string,
  ): Promise<{ message: string }> {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Incorrect email or password');
    }

    const { password: userPassword, phoneNumber } = user;

    const passwordValid = await compare(password, userPassword);
    if (!passwordValid) {
      throw new UnauthorizedException('Incorrect number or password');
    }

    if (!phoneNumber) {
      throw new BadRequestException(
        'This user does not have a registered phone number',
      );
    }

    const verificationCode = this.generateVerificationCode();
    await this.cacheManager.set(
      generateOTPCacheKey(email),
      verificationCode,
      VERIFICATION_CODE_TTL,
    );

    await lastValueFrom(
      this.httpService.post(`http://localhost:3001`, {
        phoneNumber,
        code: verificationCode,
      }),
    );

    return { message: 'verification code sent by SMS' };
  }

  async verifyCode(email: string, code: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('The user does not exist');
    }

    const savedCode = await this.cacheManager.get<string>(
      generateOTPCacheKey(email),
    );

    if (!savedCode || code !== savedCode) {
      throw new UnauthorizedException('invalid code or expired');
    }

    await this.cacheManager.del(generateOTPCacheKey(email));

    const { _id, email: userEmail, roleId, isVerified } = user;

    const payload: JwtPayloadType = {
      sub: _id.toHexString(),
      email: userEmail,
      roleId,
      isVerified,
    };

    return { access_token: this.jwtService.sign(payload) };
  }
}
