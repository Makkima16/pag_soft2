import { JwtPayloadType } from '@src/auth/types/jwt-payload.type';
import { createMockExecutionContext } from '@test/mocks/execution-context.mock';
import { ForbiddenException } from '@nestjs/common';
import { RolesGuard } from './roles.guard';
import { createMockReflector, MockReflector } from '@test/mocks/reflector.mock';
import { Reflector } from '@nestjs/core';
import { RolePermissionService } from '@src/role-permission/role-permission.service';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let mockReflector: MockReflector;
  let mockRolePermissionService: Partial<RolePermissionService>;

  const basicUserPayload: JwtPayloadType = {
    sub: 'user-id-verified',
    email: 'verified@example.com',
    roleId: 'driverRoleId',
    enabled: true,
    isVerified: true,
  };

  const basicUserWithoutRolePayload: JwtPayloadType = {
    sub: 'user-id-verified',
    email: 'verified@example.com',
    enabled: true,
    isVerified: true,
  } as JwtPayloadType;

  const adminUserPayload: JwtPayloadType = {
    sub: 'user-id-verified',
    email: 'verified@example.com',
    roleId: 'adminRoleId',
    enabled: true,
    isVerified: true,
  };

  beforeEach(() => {
    mockReflector = createMockReflector();
    mockRolePermissionService = {};
    guard = new RolesGuard(
      mockReflector as unknown as Reflector,
      mockRolePermissionService as RolePermissionService,
    );
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should allow access if no roles are required', () => {
    mockReflector.getAllAndOverride.mockReturnValue(undefined);
    const mockContext = createMockExecutionContext({
      user: { roleId: 'driverRoleId' },
    });

    expect(guard.canActivate(mockContext)).toBe(true);
    expect(mockReflector.getAllAndOverride).toHaveBeenCalledTimes(1);
  });

  it('should allow access if requiredRoles is an empty array', () => {
    mockReflector.getAllAndOverride.mockReturnValue([]);
    const mockContext = createMockExecutionContext({ user: basicUserPayload });

    expect(guard.canActivate(mockContext)).toBe(true);
    expect(mockReflector.getAllAndOverride).toHaveBeenCalledTimes(1);
  });

  it('should throw ForbiddenException if roles are required but no user is on request', () => {
    mockReflector.getAllAndOverride.mockReturnValue(['adminRoleId']);
    const mockContext = createMockExecutionContext({ user: undefined });

    expect(() => guard.canActivate(mockContext)).toThrow(
      new ForbiddenException('Access denied. User role not found.'),
    );
    expect(mockReflector.getAllAndOverride).toHaveBeenCalledTimes(1);
  });

  it('should throw ForbiddenException if roles are required but user has no role property', () => {
    mockReflector.getAllAndOverride.mockReturnValue(['adminRoleId']);
    const mockContext = createMockExecutionContext({
      user: basicUserWithoutRolePayload,
    });

    expect(() => guard.canActivate(mockContext)).toThrow(
      new ForbiddenException('Access denied. User role not found.'),
    );
    expect(mockReflector.getAllAndOverride).toHaveBeenCalledTimes(1);
  });

  it('should allow access if user has the required role (single)', () => {
    mockReflector.getAllAndOverride.mockReturnValue(['adminRoleId']);
    const mockContext = createMockExecutionContext({ user: adminUserPayload });

    expect(guard.canActivate(mockContext)).toBe(true);
    expect(mockReflector.getAllAndOverride).toHaveBeenCalledTimes(1);
  });

  it('should throw ForbiddenException if user does not have the required role', () => {
    mockReflector.getAllAndOverride.mockReturnValue([
      'adminRoleId',
      'managerRoleId',
    ]);
    const mockContext = createMockExecutionContext({ user: basicUserPayload });

    expect(() => guard.canActivate(mockContext)).toThrow(
      new ForbiddenException(
        'Access denied. Required role(s): adminRoleId, managerRoleId',
      ),
    );
    expect(mockReflector.getAllAndOverride).toHaveBeenCalledTimes(1);
  });
});
