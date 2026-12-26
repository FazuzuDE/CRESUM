module.exports = {
  preset: 'jest-expo',
  modulePaths: ['<rootDir>/node_modules/expo/node_modules'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
  // Partitioned PR and public develop CI run this suite in four verified shards.
  // The explicit flag is set only on the six ordinary Jest jobs, not on the
  // dedicated search jobs or local/non-partitioned runs.
  ...(process.env.GITHUB_ACTIONS === 'true' &&
  process.env.CRESUM_CI_EXCLUDE_EXHAUSTIVE_SEARCH === '1' &&
  (process.env.GITHUB_EVENT_NAME === 'pull_request' ||
    (process.env.GITHUB_EVENT_NAME === 'push' &&
      process.env.GITHUB_REF === 'refs/heads/develop' &&
      process.env.GITHUB_REPOSITORY === 'FazuzuDE/CRESUM'))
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
