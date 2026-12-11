import { File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';

export async function exportWrappedCard(svg: string, title: string) {
  if (!(await isAvailableAsync())) throw Error();
  const file = new File(Paths.cache, `cresum-wrapped-${Date.now()}.svg`);
  try {
    file.create();
    file.write(svg);
    await shareAsync(file.uri, {
      dialogTitle: title,
      mimeType: 'image/svg+xml',
      UTI: 'public.svg-image',
    });
  } finally {
    if (file.exists) file.delete();
  }
}
