/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JwtPayloadType } from '@src/auth/types/jwt-payload.type';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    return super.canActivate(context);
  }

  handleRequest<TUser = JwtPayloadType>(
    err: any,
    user: TUser | false,
    _info: any,
    _context: ExecutionContext,
  ) {
    if (err || !user) {
      throw err || new UnauthorizedException('Invalid or missing token');
    }

    return user;
  }
}
