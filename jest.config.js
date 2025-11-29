/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  // src folder mein tests dhoondhega (yahan humne tests/ folder rakha hai)
  roots: ['<rootDir>/tests'], 
  // Code coverage ke liye
  collectCoverage: true, 
  coverageDirectory: 'coverage',
  // Module aliases ko handle karna (agar aapne tsconfig mein @utils use kiya hai)
  moduleNameMapper: {
    '^@utils/(.*)$': '<rootDir>/src/utils/$1',
    '^@core/(.*)$': '<rootDir>/src/core/$1',
  },
};