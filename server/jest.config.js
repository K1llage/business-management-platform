/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
  testMatch: ["**/__tests__/**/*.test.ts", "**/?(*.)+(spec|test).ts"],
  clearMocks: true,
  verbose: true,
  setupFiles: ["<rootDir>/src/__test__/setup.ts"],
};