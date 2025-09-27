/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { ExecutionContext } from '@nestjs/common';
import { HttpArgumentsHost } from '@nestjs/common/interfaces';

type MockRequest = {
  user?: any;
  headers?: Record<string, string>;
  body?: any;
};

export type MockExecutionContext = Omit<ExecutionContext, 'switchToHttp'> & {
  switchToHttp: () => MockHttpArgumentsHost;
};

export type MockHttpArgumentsHost = Omit<
  HttpArgumentsHost,
  'getRequest' | 'getResponse'
> & {
  getRequest: <T = MockRequest>() => T;
  getResponse: <T = any>() => T;
};

/**
 * Creates a mock ExecutionContext for testing Guards and Interceptors.
 * @param mockRequest Optional mock request object to customize the context.
 * @returns A mocked ExecutionContext object.
 */
export const createMockExecutionContext = (
  mockRequest: MockRequest = {},
): MockExecutionContext => {
  const mockHttpRequest = {
    ...mockRequest,
    user: mockRequest.user,
    body: mockRequest.body || {},
    headers: mockRequest.headers || {},
  };

  const mockHttpResponse = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };

  const mockHttpArgumentsHost: MockHttpArgumentsHost = {
    getRequest: jest.fn().mockReturnValue(mockHttpRequest) as <
      T = MockRequest,
    >() => T,
    getResponse: jest.fn().mockReturnValue(mockHttpResponse) as <
      T = any,
    >() => T,
    getNext: jest.fn(),
  };

  return {
    switchToHttp: jest.fn().mockReturnValue(mockHttpArgumentsHost),
    getClass: jest.fn(),
    getHandler: jest.fn(),
    getArgs: jest.fn(),
    getArgByIndex: jest.fn(),
    switchToRpc: jest.fn(),
    switchToWs: jest.fn(),
    getType: jest.fn().mockReturnValue('http'),
  };
};
