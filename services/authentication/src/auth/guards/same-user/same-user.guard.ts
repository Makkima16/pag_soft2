/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { JwtPayloadType } from '@src/auth/types/jwt-payload.type';
import { Observable } from 'rxjs';

@Injectable()
export class SameUserGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();

    const user = request.user as unknown as JwtPayloadType;
    const body = request.body; // Request body

    if (!user || !user.email) {
      throw new ForbiddenException(
        'Access denied. User account is not enabled.',
      );
    }

    const targetEmail = body?.email;
    if (!targetEmail) {
      throw new BadRequestException(
        'Target email is missing in the request body.',
      );
    }

    if (user.email.toLowerCase() !== targetEmail.toLowerCase()) {
      throw new ForbiddenException(
        'Access denied. You can only modify your own data.',
      );
    }

    return true;
  }
}
