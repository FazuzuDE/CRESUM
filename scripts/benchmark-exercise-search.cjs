/* global __dirname */
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'lib/i18n/registry.ts'), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
});
const exportsObject = {};
vm.runInNewContext(outputText, { exports: exportsObject });
const locales = Object.keys(exportsObject.localeRegistry).sort();
assert.ok(locales.length >= 4, 'Expected at least four registry entries');
assert.ok(
  locales.every((locale) => /^[a-z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/.test(locale)),
  'Unexpected locale code: do not interpolate it into a test-name pattern',
);

const groups = Array.from({ length: 4 }, (_, n) =>
  locales.filter((_, index) => index % 4 === n),
);
assert.deepEqual(
  groups.flat().sort(),
  locales,
  'Groups must partition the registry',
);
const mode = process.argv[2];
if (mode === '--plan') {
  console.log(JSON.stringify({ reference: locales, groups }, null, 2));
} else {
  assert.match(
    mode || '',
    /^(reference|[1-4])$/,
    'Choose reference or group 1–4',
  );
  const selected = mode === 'reference' ? locales : groups[Number(mode) - 1];
  const title = (locale) =>
    `finds every authored ${locale} synonym in another UI language`;
  const pattern = `^finds every authored (?:${selected.join('|')}) synonym in another UI language$`;
  const temporary = fs.mkdtempSync(
    path.join(os.tmpdir(), 'cresum-search-pilot-'),
  );
  try {
    const report = path.join(temporary, 'jest.json');
    const start = Date.now();
    const result = spawnSync(
      process.execPath,
      [
        require.resolve('jest/bin/jest'),
        '--runInBand',
        '--runTestsByPath',
        'lib/__tests__/exercise-search.test.ts',
        '--testNamePattern',
        pattern,
        '--json',
        '--outputFile',
        report,
      ],
      { cwd: root, stdio: 'inherit' },
    );
    if (result.error) throw result.error;
    assert.equal(result.status, 0, 'Jest failed');
    const data = JSON.parse(fs.readFileSync(report, 'utf8'));
    const passed = data.testResults
      .flatMap((suite) => suite.assertionResults)
      .filter((entry) => entry.status === 'passed')
      .map((entry) => entry.fullName)
      .sort();
    assert.deepEqual(
      passed,
      selected.map(title).sort(),
      'No locale may be missed or counted twice',
    );
    console.log(
      'CRESUM_SEARCH_PILOT ' +
        JSON.stringify({ mode, locales: selected, testMs: Date.now() - start }),
    );
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
}
