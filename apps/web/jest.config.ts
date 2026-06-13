import type { Config } from 'jest';
import nextJest from 'next/jest';

const createJestConfig = nextJest({ dir: './apps/web' });

const config: Config = {
  displayName: 'web',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@medboard/shared-types$': '<rootDir>/../../libs/shared/types/src/index.ts',
  },
  testMatch: ['<rootDir>/src/**/*.(spec|test).(ts|tsx)'],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts', '!src/**/*.stories.tsx'],
  coverageDirectory: '../../coverage/apps/web',
};

export default createJestConfig(config);
