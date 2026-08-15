import { pathsToModuleNameMapper } from 'ts-jest';
import { readFileSync } from 'fs';

const tsConfig = JSON.parse(readFileSync('./tsconfig.json', 'utf8'));

const config = {
  preset: 'ts-jest',
  testEnvironment: 'jest-environment-jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  // Default 'babel' coverage provider pulls in babel-plugin-istanbul ->
  // @babel/core -> @babel/helper-compilation-targets, which in this pnpm
  // install resolves a broken/incompatible nested copy of lru-cache
  // ("_lruCache is not a constructor"), crashing every suite as soon as
  // --coverage is passed. Switching to the V8 native coverage provider
  // avoids that dependency chain entirely; source is already TS/TSX run
  // through ts-jest, so V8's coverage is accurate here.
  coverageProvider: 'v8',
  moduleNameMapper: {
    // pnpm on Windows can materialize react-dom's peer copy of "react" as a
    // physically separate folder from the top-level "react" (different
    // inode, same version), so requiring 'react' from inside react-dom
    // yields a second module instance. That breaks reconciliation silently
    // (rendered elements lose their children) instead of throwing. Forcing
    // every 'react'/'react-dom' require to the single top-level copy fixes it.
    '^react$': '<rootDir>/node_modules/react',
    '^react-dom$': '<rootDir>/node_modules/react-dom',
    '^react-dom/(.*)$': '<rootDir>/node_modules/react-dom/$1',
    '^react/(.*)$': '<rootDir>/node_modules/react/$1',
    ...pathsToModuleNameMapper(tsConfig.compilerOptions.paths || {}, { prefix: '<rootDir>/' })
  },
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/.next/'],
  testMatch: [
    '**/__tests__/**/*.{js,jsx,ts,tsx}',
    '**/*.{spec,test}.{js,jsx,ts,tsx}'
  ],
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      tsconfig: {
        // React 19's automatic JSX runtime; matches the source files, which
        // don't import React explicitly.
        jsx: 'react-jsx'
      }
    }]
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  // Coverage is scoped to the app's own logic (the ranking board, lib and
  // hooks). components/ui/** is vendored shadcn/Radix boilerplate, and
  // config/layout files carry no meaningful logic to unit test, so both are
  // excluded from the coverage target.
  collectCoverageFrom: [
    '**/*.{js,jsx,ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/.next/**',
    '!**/coverage/**',
    '!**/*.config.{js,mjs,ts}',
    '!jest.setup.js',
    '!components/ui/**',
    '!app/layout.tsx',
    '!next-env.d.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};

export default config;