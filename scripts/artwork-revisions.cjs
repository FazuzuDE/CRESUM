const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const result = {};
const root = 'assets/exercises';
for (const variant of fs.readdirSync(root).sort()) {
  for (const model of ['male', 'female']) {
    for (const suffix of model === 'male' ? ['', 'male'] : ['female']) {
      const dir = path.join(root, variant, suffix);
      const file = path.join(dir, 'technique-manifest.json');
      if (!fs.existsSync(file)) continue;
      const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (
        manifest.variantId !== variant ||
        manifest.model !== model ||
        !manifest.revision
      )
        continue;
      const matches = ['start', 'finish'].every((phase) => {
        const asset = path.join(dir, phase + '.webp');
        return (
          fs.existsSync(asset) &&
          crypto
            .createHash('sha256')
            .update(fs.readFileSync(asset))
            .digest('hex') === manifest.assets?.[phase]?.sha256
        );
      });
      if (matches) result[variant + '/' + model] = manifest.revision;
    }
  }
}
const dest = 'lib/artwork-revisions.json';
if (process.argv.includes('--write'))
  fs.writeFileSync(dest, JSON.stringify(result, null, 2) + '\n');
else
  require('node:assert/strict').deepEqual(
    JSON.parse(fs.readFileSync(dest, 'utf8')),
    result,
  );
