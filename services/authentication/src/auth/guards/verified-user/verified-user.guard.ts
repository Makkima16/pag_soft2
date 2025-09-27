/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { JwtPayloadType } from '@src/auth/types/jwt-payload.type';
import { Observable } from 'rxjs';

@Injectable()
export class VerifiedUserGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const user = request.user as unknown as JwtPayloadType;

    if (!user) {
      throw new ForbiddenException(
        'Access denied. User account is not verified.',
      );
    }

    if (!user.isVerified) {
      throw new ForbiddenException(
        'Access denied. User account is not verified.',
      );
    }

    return true;
  }
}
