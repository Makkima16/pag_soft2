import { createMockExecutionContext } from '@test/mocks/execution-context.mock';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtPayloadType } from '@src/auth/types/jwt-payload.type';
import { UnauthorizedException } from '@nestjs/common';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  const mockUserPayload: JwtPayloadType = {
    sub: 'user-id-123',
    email: 'test@example.com',
    roleId: 'driverRoleId',
    enabled: true,
    isVerified: true,
  };

  beforeEach(() => {
    guard = new JwtAuthGuard();
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('handleRequest', () => {
    it('should return user payload if token is valid and user is enabled', () => {
      const mockContext = createMockExecutionContext();
      const user = guard.handleRequest(
        null,
        mockUserPayload,
        null,
        mockContext,
      );

      expect(user).toEqual(mockUserPayload);
    });

    it('should throw error if error is provided', () => {
      const mockContext = createMockExecutionContext();
      const error = new Error('Some JWT Error');
      expect(() =>
        guard.handleRequest(error, false, null, mockContext),
      ).toThrow(error);
    });

    it('should throw UnauthorizedException if user is false (token invalid/missing)', () => {
      const mockContext = createMockExecutionContext();
      expect(() => guard.handleRequest(null, false, null, mockContext)).toThrow(
        new UnauthorizedException('Invalid or missing token'),
      );
    });

    it('should throw UnauthorizedException if user is not enabled', () => {
      const mockedDisabledUserPayload: JwtPayloadType = {
        ...mockUserPayload,
        enabled: false,
      };
      const mockContext = createMockExecutionContext();

      expect(() =>
        guard.handleRequest(null, mockedDisabledUserPayload, null, mockContext),
      ).toThrow(
        new UnauthorizedException(
          'User account is disabled. Please contact support.',
        ),
      );
    });
  });
});
