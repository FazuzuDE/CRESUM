const { verifyAssertions } = jest.requireActual(
  '../../scripts/ci-search-shard.cjs',
);

const titles = (locale: string) => [
  `finds every authored ${locale} synonym in another UI language`,
  `projects every ${locale} catalog record to browse and search`,
];
const locales = ['de', 'en', 'fr'];
const selected = ['de', 'fr'];
const assertions = locales.flatMap((locale) =>
  titles(locale).map((fullName) => ({
    fullName,
    status: selected.includes(locale) ? 'passed' : 'pending',
  })),
);
const report = (rows = assertions) => ({
  testResults: [{ assertionResults: rows }],
});
it('accepts precisely two successful kinds for each selected locale', () => {
  expect(() => verifyAssertions(report(), locales, selected)).not.toThrow();
});
it.each([
  ['missing projection', assertions.slice(1)],
  ['duplicate title', [...assertions, assertions[0]]],
  [
    'unknown locale',
    [...assertions, { fullName: titles('xx')[0], status: 'pending' }],
  ],
  [
    'selected title skipped',
    assertions.map((row, index) =>
      index === 1 ? { ...row, status: 'pending' } : row,
    ),
  ],
  [
    'unselected title executed',
    assertions.map((row) =>
      row.fullName === titles('en')[1] ? { ...row, status: 'passed' } : row,
    ),
  ],
] as const)('rejects %s', (_name, rows) => {
  expect(() =>
    verifyAssertions(report([...rows]), locales, selected),
  ).toThrow();
});
