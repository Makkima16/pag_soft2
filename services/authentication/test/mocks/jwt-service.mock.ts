import { JwtService } from '@nestjs/jwt';

export type MockJwtService = Partial<JwtService>;

export const createMockJwtService = (): MockJwtService => ({
  sign: jest.fn().mockReturnValue('jwt-token-test'),
});
