// Temporary CI diagnostic for the four public Galician source files.
// Never substitutes success for a failed locked Prettier check.
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const cli = path.join(
  path.dirname(require.resolve('prettier/package.json')),
  'bin/prettier.cjs',
);
const files = [
  'lib/i18n/galician-formats.ts',
  'lib/i18n/locales/gl/onboarding.ts',
  'lib/i18n/locales/gl/profile.ts',
  'lib/i18n/locales/gl/progress.ts',
];
for (const file of files) {
  const formatted = execFileSync(process.execPath, [cli, file]);
  const parts = formatted.toString('base64').match(/.{1,3000}/g) || [];
  for (const [i, part] of parts.entries()) {
    process.stdout.write(
      `GALICIAN_FORMAT ${file} ${i + 1} ${parts.length} ${part}\n`,
    );
  }
}
process.exitCode = 1;
