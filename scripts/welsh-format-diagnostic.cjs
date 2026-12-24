// Temporary CI diagnostic for the three public Welsh source files.
// Never substitutes success for a failed locked Prettier check.
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const cli = path.join(
  path.dirname(require.resolve('prettier/package.json')),
  'bin/prettier.cjs',
);
const files = [
  'lib/i18n/locales/cy/catalog.ts',
  'lib/i18n/welsh-formats.ts',
  'lib/i18n/search/cy.ts',
];
for (const file of files) {
  const formatted = execFileSync(process.execPath, [cli, file]);
  const parts = formatted.toString('base64').match(/.{1,3000}/g) || [];
  for (const [i, part] of parts.entries()) {
    process.stdout.write(
      `WELSH_FORMAT ${file} ${i + 1} ${parts.length} ${part}\n`,
    );
  }
}
process.exitCode = 1;
