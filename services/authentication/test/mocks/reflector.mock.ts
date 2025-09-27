import { Reflector } from '@nestjs/core';

/**
 * Defines the shape of the mock Reflector, focusing on the methods used.
 * Uses Jest's mock types for the methods.
 */
export type MockReflector = Pick<Reflector, 'getAllAndOverride'> & {
  getAllAndOverride: jest.Mock<any, [metadataKey: any, targets: any[]]>;
};

/**
 * Creates a mock instance of the Reflector service.
 * Initializes the necessary methods with jest.fn().
 * @returns A MockReflector object.
 */
export const createMockReflector = (): MockReflector => ({
  getAllAndOverride: jest.fn(),
});
