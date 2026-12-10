import {
  noteLines,
  noteLink,
  PersonalNotesRepository,
} from '../personal-notes';

it('renders plain notes literally and formats only opted-in notes', () => {
  const text =
    '- **Weight** and *tempo*\n[Guide](https://example.com/)\n<b>HTML</b>';
  expect(noteLines({ text })[0]).toEqual({
    bullet: false,
    spans: [{ text: '- **Weight** and *tempo*' }],
  });
  expect(noteLines({ text, formatted: true })).toEqual([
    {
      bullet: true,
      spans: [
        { text: 'Weight', emphasis: 'bold' },
        { text: ' and ' },
        { text: 'tempo', emphasis: 'italic' },
      ],
    },
    { bullet: false, spans: [{ text: 'Guide', url: 'https://example.com/' }] },
    { bullet: false, spans: [{ text: '<b>HTML</b>' }] },
  ]);
});

it('treats unsupported targets as literal text and rejects misleading credentials', () => {
  for (const target of [
    'javascript:alert',
    'data:text/html,test',
    'myapp://session',
    '//example.com',
    'https://good.test@bad.test/',
    'https://bad.test/white space',
  ]) {
    expect(noteLink(target)).toBeUndefined();
    const text = `[Open](${target})`;
    expect(noteLines({ text, formatted: true })[0].spans).toEqual([{ text }]);
  }
});

it('keeps existing notes when a write fails and lets the user retry or erase a note', async () => {
  let persisted: string | null = null;
  const setItem = jest.fn(async (_key: string, value: string) => {
    persisted = value;
  });
  const repository = new PersonalNotesRepository({
    getItem: async () => persisted,
    setItem,
  });
  await repository.save('exercise', 'test', { text: 'Original' });
  setItem.mockRejectedValueOnce(Error('write failed'));
  await expect(
    repository.save('exercise', 'test', { text: 'Draft' }),
  ).rejects.toThrow();
  expect(await repository.load('exercise', 'test')).toEqual({
    text: 'Original',
  });
  await repository.save('exercise', 'test', { text: 'Draft' });
  expect(await repository.load('exercise', 'test')).toEqual({ text: 'Draft' });
  await repository.save('exercise', 'test', { text: '  \n' });
  expect(await repository.load('exercise', 'test')).toBeUndefined();
});
