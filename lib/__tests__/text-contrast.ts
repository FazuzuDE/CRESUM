// WCAG relative luminance for the opaque sRGB colors used in these controls.
function luminance(hex: string) {
  const channels = [1, 3, 5].map((offset) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function expectReadableText(foreground: string, background: string) {
  const ink = luminance(foreground);
  const surface = luminance(background);
  expect(
    (Math.max(ink, surface) + 0.05) / (Math.min(ink, surface) + 0.05),
  ).toBeGreaterThanOrEqual(4.5);
}
