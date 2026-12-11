import { colors } from './theme';

const xml = (value: string) =>
  Array.from(value)
    .filter((character) => {
      const code = character.codePointAt(0)!;
      return (
        code >= 32 &&
        !(code >= 0xd800 && code <= 0xdfff) &&
        code !== 0xfffe &&
        code !== 0xffff
      );
    })
    .join('')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export function wrappedCardSvg(
  title: string,
  heading: string,
  rows: string[],
  footer: string,
  rtl: boolean,
) {
  const height = 184 + 48 * rows.length;
  const line = (value: string, at: number, size: number, color: string) => {
    const width = Array.from(value).length * size * 0.62;
    const fittedSize = width > 550 ? (size * 550) / width : size;
    return `<text x="${rtl ? 588 : 32}" y="${at}" font-size="${fittedSize}" fill="${color}" unicode-bidi="embed" direction="${rtl ? 'rtl' : 'ltr'}">${xml(value)}</text>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="620" height="${height}" viewBox="0 0 620 ${height}"><rect width="620" height="${height}" rx="28" fill="${colors.background}"/><g font-family="system-ui,sans-serif">${line(title, 50, 24, colors.textSecondary)}${line(heading, 99, 36, colors.textPrimary)}${rows.map((row, i) => line(row, 150 + 48 * i, 27, colors.textPrimary)).join('')}${line(footer, height - 23, 18, colors.textSecondary)}</g></svg>`;
}
