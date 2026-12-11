export async function exportWrappedCard(svg: string, _title: string) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cresum-wrapped.svg';
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
