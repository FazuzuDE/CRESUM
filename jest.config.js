module.exports = {
  preset: 'jest-expo',
  modulePaths: ['<rootDir>/node_modules/expo/node_modules'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
  // PR CI runs this single exhaustive suite in four verified, required shards.
  // Local and non-PR runs continue to discover and run it normally.
  ...(process.env.GITHUB_ACTIONS === 'true' &&
  process.env.GITHUB_EVENT_NAME === 'pull_request' &&
  process.env.CRESUM_CI_EXCLUDE_EXHAUSTIVE_SEARCH === '1'
    ? {
        testPathIgnorePatterns: [
          '/node_modules/',
          '/lib/__tests__/exercise-search-authored-synonyms\\.test\\.ts$',
        ],
      }
    : {}),
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  collectCoverageFrom: ['lib/**/*.{ts,tsx}', '!lib/**/__tests__/**'],
};
