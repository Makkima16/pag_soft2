import { ForbiddenException, BadRequestException } from '@nestjs/common';
import { SameUserGuard } from './same-user.guard';
import { createMockExecutionContext } from '../../../../test/mocks/execution-context.mock';
import { JwtPayloadType } from '@src/auth/types/jwt-payload.type';

describe('SameUserGuard', () => {
  let guard: SameUserGuard;

  const validUserPayload: JwtPayloadType = {
    sub: 'user-id-1',
    email: 'test@example.com',
    roleId: 'driverRoleId',
    enabled: true,
    isVerified: true,
  };

  const userPayloadWithoutEmail: Partial<JwtPayloadType> = {
    sub: 'user-id-2',
    roleId: 'driverRoleId',
    enabled: true,
    isVerified: true,
  };

  const bodyWithMatchingEmail = { email: 'test@example.com' };
  const bodyWithMatchingEmailCaps = { email: 'TEST@EXAMPLE.COM' };
  const bodyWithDifferentEmail = { email: 'another@example.com' };
  const bodyWithoutEmail = { otherData: 'some value' };
  const emptyBody = {};

  beforeEach(() => {
    guard = new SameUserGuard();
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    it('should return true if user email matches body email (case-insensitive)', () => {
      let mockContext = createMockExecutionContext({
        user: validUserPayload,
        body: bodyWithMatchingEmail,
      });

      expect(guard.canActivate(mockContext)).toBe(true);

      mockContext = createMockExecutionContext({
        user: validUserPayload,
        body: bodyWithMatchingEmailCaps,
      });

      expect(guard.canActivate(mockContext)).toBe(true);
    });

    it('should throw ForbiddenException if user email does not match body email', () => {
      const mockContext = createMockExecutionContext({
        user: validUserPayload,
        body: bodyWithDifferentEmail,
      });

      expect(() => guard.canActivate(mockContext)).toThrow(
        new ForbiddenException(
          'Access denied. You can only modify your own data.',
        ),
      );
    });

    it('should throw BadRequestException if target email is missing in the body', () => {
      let mockContext = createMockExecutionContext({
        user: validUserPayload,
        body: bodyWithoutEmail,
      });

      expect(() => guard.canActivate(mockContext)).toThrow(
        new BadRequestException('Target email is missing in the request body.'),
      );

      mockContext = createMockExecutionContext({
        user: validUserPayload,
        body: emptyBody,
      });

      expect(() => guard.canActivate(mockContext)).toThrow(
        new BadRequestException('Target email is missing in the request body.'),
      );
    });

    it('should throw ForbiddenException if user is not attached to the request', () => {
      const mockContext = createMockExecutionContext({
        user: undefined,
        body: bodyWithMatchingEmail,
      });

      expect(() => guard.canActivate(mockContext)).toThrow(
        new ForbiddenException('Access denied. User account is not enabled.'),
      );
    });

    it('should throw ForbiddenException if user object exists but lacks email property', () => {
      const mockContext = createMockExecutionContext({
        user: userPayloadWithoutEmail,
        body: bodyWithMatchingEmail,
      });

      expect(() => guard.canActivate(mockContext)).toThrow(
        new ForbiddenException('Access denied. User account is not enabled.'),
      );
    });
  });
});
