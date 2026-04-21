import { pathsToModuleNameMapper } from 'ts-jest';
import { readFileSync } from 'fs';

const tsConfig = JSON.parse(readFileSync('./tsconfig.json', 'utf8'));

const config = {
  preset: 'ts-jest',
  testEnvironment: 'jest-environment-jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: pathsToModuleNameMapper(tsConfig.compilerOptions.paths || {}, { prefix: '<rootDir>/' }),
  testMatch: [
    '**/__tests__/**/*.{js,jsx,ts,tsx}',
    '**/*.{spec,test}.{js,jsx,ts,tsx}'
  ],
  testPathIgnorePatterns: ['/node_modules/', '/.worktrees/', '/worktree/'],
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      tsconfig: {
        jsx: 'react-jsx'
      }
    }]
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  collectCoverageFrom: [
    '**/*.{js,jsx,ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/.next/**',
    '!**/coverage/**',
    '!**/jest.config.mjs',
    '!**/jest.setup.js',
    '!**/next.config.mjs',
    '!**/tailwind.config.ts',
    '!**/postcss.config.mjs',
    // Exclude shadcn/ui auto-generated components — not business logic
    '!**/components/ui/**',
    // Exclude shadcn hooks — not business logic
    '!**/hooks/**',
    // Exclude Next.js route handler boilerplate for [...nextauth]
    '!**/app/api/auth/\\[...nextauth\\]/**',
    // Exclude Next.js layout and simple page wrappers
    '!**/app/layout.tsx',
    '!**/app/(auth)/layout.tsx',
    '!**/app/(auth)/login/page.tsx',
    '!**/app/(auth)/register/page.tsx',
    '!**/app/page.tsx'
  ]
};

export default config;