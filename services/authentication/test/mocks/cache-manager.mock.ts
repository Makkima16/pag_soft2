import { Cache } from '@nestjs/cache-manager';

export type MockCacheManager = Partial<Record<keyof Cache, jest.Mock>>;

export const createMockCacheManager = (): MockCacheManager => ({
  get: jest.fn(),
  set: jest.fn().mockResolvedValue(undefined),
  del: jest.fn().mockResolvedValue(undefined),
});
