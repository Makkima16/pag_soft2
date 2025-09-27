import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayloadType } from '../types/jwt-payload.type';
import { UsersService } from '@src/users/users.service';
import { UserEntity } from '@src/users/entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    const secret = configService.get<string>('JWT_SECRET');

    if (!secret) {
      throw new Error('JWT_SECRET environment variable not set');
    }

    super({
      ignoreExpiration: false,
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: secret,
    });
  }

  async validate(payload: JwtPayloadType): Promise<JwtPayloadType> {
    const { sub, email } = payload;

    const user: UserEntity | null = await this.usersService.findById(sub);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (!user.enabled) {
      throw new UnauthorizedException(
        'User account is disabled. Please contact support.',
      );
    }

    if (!user.isVerified) {
      throw new UnauthorizedException('User account is not verified.');
    }

    return {
      sub,
      email,
      roleId: user.roleId,
      isVerified: user.isVerified,
    };
  }
}
