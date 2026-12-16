import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const assets = [
  'ankle-strap',
  'barbell',
  'bench',
  'dumbbells',
  'ez-bar',
  'glute-ham-developer',
  'resistance-band',
  'short-straight-bar',
  'single-d-handle',
  'standing-leg-curl-machine',
  'step-platform',
  'triceps-rope',
  'vertical-leg-press-machine',
] as const;

it.each(assets)('%s keeps a 512 × 512 lossless alpha thumbnail', (name) => {
  const data = readFileSync(
    join(__dirname, '../../assets/equipment', `${name}.webp`),
  );
  expect(data.toString('ascii', 0, 4)).toBe('RIFF');
  expect(data.toString('ascii', 8, 12)).toBe('WEBP');
  for (let cursor = 12; cursor + 8 < data.length;) {
    const size = data.readUInt32LE(cursor + 4);
    if (data.toString('ascii', cursor, cursor + 4) === 'VP8L') {
      expect(data[cursor + 8]).toBe(0x2f);
      const features = data.readUInt32LE(cursor + 9);
      expect((features & 0x3fff) + 1).toBe(512);
      expect(((features >>> 14) & 0x3fff) + 1).toBe(512);
      expect((features >>> 28) & 1).toBe(1);
      return;
    }
    cursor += 8 + size + (size & 1);
  }
  throw new Error(`Missing lossless image data for ${name}`);
});
