import nestJest from 'next/jest';
import type { Config } from 'jest';

const createJestConfig = nestJest({
	dir: './',
});

const customJestConfig: Config = {
	setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],

	moduleNameMapper: {
		'^@/components/(.*)$': '<rootDir>/src/components/$1',
		'^@/hooks/(.*)$': '<rootDir>/src/hooks/$1',
		'^@/stores/(.*)$': '<rootDir>/src/stores/$1',
		'^@/lib/(.*)$': '<rootDir>/src/lib/$1',
		'^@/services/(.*)$': '<rootDir>/src/services/$1',
		'^@/utils/(.*)$': '<rootDir>/src/utils/$1',
		'^@/app/(.*)$': '<rootDir>/src/app/$1',
		'^@/providers/(.*)$': '<rootDir>/src/providers/$1',
	},

	testEnvironment: 'jest-environment-jsdom',

	transform: {
		'^.+\\.(t|j)sx?$': [
			'@swc/jest',
			{
				jsc: {
					transform: {
						react: {
							runtime: 'automatic', // Necesario para el nuevo JSX transform
						},
					},
				},
			},
		],
	},

	testPathIgnorePatterns: ['<rootDir>/.next/', '<rootDir>/node_modules/'],
};

export default createJestConfig(customJestConfig);
