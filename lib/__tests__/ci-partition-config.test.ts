import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';

const source = readFileSync(resolve(__dirname, '../../jest.config.js'), 'utf8');
const enabled = {
  GITHUB_ACTIONS: 'true',
  CRESUM_CI_EXCLUDE_EXHAUSTIVE_SEARCH: '1',
};

function ignoresExhaustive(env: Record<string, string>) {
  const module: {
    exports: { testPathIgnorePatterns?: string[] };
  } = { exports: {} };
  runInNewContext(source, { module, process: { env } });
  const path =
    '/checkout/lib/__tests__/exercise-search-authored-synonyms.test.ts';
  const ordinary = '/checkout/lib/__tests__/local-backup.test.ts';
  const patterns = module.exports.testPathIgnorePatterns ?? [];
  expect(patterns.some((value) => new RegExp(value).test(ordinary))).toBe(
    false,
  );
  return patterns.some((value) => new RegExp(value).test(path));
}

it.each([
  ['PR partition', { ...enabled, GITHUB_EVENT_NAME: 'pull_request' }, true],
  [
    'public develop partition',
    {
      ...enabled,
      GITHUB_EVENT_NAME: 'push',
      GITHUB_REF: 'refs/heads/develop',
      GITHUB_REPOSITORY: 'FazuzuDE/CRESUM',
    },
    true,
  ],
  [
    'dedicated search job on develop',
    {
      GITHUB_ACTIONS: 'true',
      GITHUB_EVENT_NAME: 'push',
      GITHUB_REF: 'refs/heads/develop',
      GITHUB_REPOSITORY: 'FazuzuDE/CRESUM',
    },
    false,
  ],
  [
    'dedicated search on PR',
    { GITHUB_ACTIONS: 'true', GITHUB_EVENT_NAME: 'pull_request' },
    false,
  ],
  ['ordinary local run', {}, false],
  [
    'local accidental flag',
    { CRESUM_CI_EXCLUDE_EXHAUSTIVE_SEARCH: '1' },
    false,
  ],
  [
    'main push',
    {
      ...enabled,
      GITHUB_EVENT_NAME: 'push',
      GITHUB_REF: 'refs/heads/main',
      GITHUB_REPOSITORY: 'FazuzuDE/CRESUM',
    },
    false,
  ],
  [
    'other repository develop push',
    {
      ...enabled,
      GITHUB_EVENT_NAME: 'push',
      GITHUB_REF: 'refs/heads/develop',
      GITHUB_REPOSITORY: 'other/CRESUM',
    },
    false,
  ],
  ['manual run', { ...enabled, GITHUB_EVENT_NAME: 'workflow_dispatch' }, false],
])('exhaustive search discovery: %s', (_name, env, expected) => {
  expect(ignoresExhaustive(env as Record<string, string>)).toBe(expected);
});
