import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = context
      .switchToHttp()
      .getRequest<{ user?: { roleId?: string } }>();
    if (!user || !user.roleId) {
      throw new ForbiddenException('Access denied. User role not found.');
    }

    if (requiredRoles.includes(user.roleId)) {
      return true;
    }

    throw new ForbiddenException(
      `Access denied. Required role(s): ${requiredRoles.join(', ')}`,
    );
  }
}
