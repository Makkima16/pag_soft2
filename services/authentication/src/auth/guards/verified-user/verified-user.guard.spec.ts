import { JwtPayloadType } from '@src/auth/types/jwt-payload.type';
import { VerifiedUserGuard } from './verified-user.guard';
import { createMockExecutionContext } from '@test/mocks/execution-context.mock';
import { ForbiddenException } from '@nestjs/common';

describe('VerifiedUserGuard', () => {
  let guard: VerifiedUserGuard;

  const verifiedUserPayload: JwtPayloadType = {
    sub: 'user-id-verified',
    email: 'verified@example.com',
    roleId: 'driverRoleId',
    enabled: true,
    isVerified: true,
  };

  beforeEach(() => {
    guard = new VerifiedUserGuard();
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    it('should return true if user is verified', () => {
      const mockContext = createMockExecutionContext({
        user: verifiedUserPayload,
      });
      const result = guard.canActivate(mockContext);
      expect(result).toBe(true);
    });

    it('should throw ForbiddenException if user is not verified', () => {
      const mockContext = createMockExecutionContext({
        user: {
          ...verifiedUserPayload,
          isVerified: false,
        },
      });
      expect(() => guard.canActivate(mockContext)).toThrow(
        new ForbiddenException('Access denied. User account is not verified.'),
      );
    });

    it('should throw ForbiddenException if user is not present', () => {
      const mockContext = createMockExecutionContext();
      expect(() => guard.canActivate(mockContext)).toThrow(
        new ForbiddenException('Access denied. User account is not verified.'),
      );
    });
  });
});
