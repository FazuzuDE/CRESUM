import type { KeyValueStorage } from './workout-repository';

export const PERSONAL_NOTES_KEY = 'cresum_personal_notes_v1';
export const maxNoteLength = 4000;
const maxDocumentLength = 350_000;
export type NoteScope = 'exercise' | 'program';
export type PersonalNote = { text: string; formatted?: true };
type Notes = Record<NoteScope, Record<string, PersonalNote>>;
const object = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const validNote = (value: unknown): value is PersonalNote =>
  object(value) &&
  typeof value.text === 'string' &&
  value.text.length <= maxNoteLength &&
  (value.formatted === undefined || value.formatted === true);

const validIndex = (value: unknown): value is Record<string, PersonalNote> =>
  object(value) && Object.values(value).every(validNote);

export function readPersonalNotes(raw: string | null): Notes {
  if (raw === null) return { exercise: {}, program: {} };
  if (raw.length > maxDocumentLength) throw Error('Invalid notes document');
  const data: unknown = JSON.parse(raw);
  if (!object(data) || data.version !== 1)
    throw Error('Invalid notes document');
  const { exercise, program } = data;
  if (!validIndex(exercise) || !validIndex(program))
    throw Error('Invalid notes document');
  return { exercise, program };
}

export class PersonalNotesRepository {
  private pending: Promise<unknown> = Promise.resolve();

  constructor(private readonly storage: KeyValueStorage) {}

  async load(scope: NoteScope, id: string) {
    await this.pending;
    const notes = readPersonalNotes(
      await this.storage.getItem(PERSONAL_NOTES_KEY),
    );
    return Object.hasOwn(notes[scope], id) ? notes[scope][id] : undefined;
  }

  save(scope: NoteScope, id: string, value: PersonalNote) {
    const operation = this.pending.then(async () => {
      if (!validNote(value)) throw Error('Invalid note');
      const notes = readPersonalNotes(
        await this.storage.getItem(PERSONAL_NOTES_KEY),
      );
      if (value.text.trim()) {
        notes[scope] = { ...notes[scope], [id]: value };
      } else {
        delete notes[scope][id];
      }
      const raw = JSON.stringify({ version: 1, ...notes });
      if (raw.length > maxDocumentLength) throw Error('Notes storage is full');
      await this.storage.setItem(PERSONAL_NOTES_KEY, raw);
      if ((await this.storage.getItem(PERSONAL_NOTES_KEY)) !== raw)
        throw Error('Could not verify saved note');
      return value.text.trim() ? value : undefined;
    });
    this.pending = operation.catch(() => undefined);
    return operation;
  }

  async waitForPendingWrites() {
    await this.pending;
  }
}

export function noteLink(value: string) {
  // Reject host ambiguity and control characters before normalizing the URL.
  if (!/^https?:\/\/[^/]/i.test(value) || /[\s\\<>\p{Cc}\p{Cf}]/u.test(value))
    return;
  try {
    const url = new URL(value);
    if (url.hostname && !url.username && !url.password) return url.href;
  } catch {
    return;
  }
}

type Span = { text: string; emphasis?: 'bold' | 'italic'; url?: string };

export function noteLines(
  note: PersonalNote,
): { bullet: boolean; spans: Span[] }[] {
  return note.text.split(/\r?\n/).map((line) => {
    if (!note.formatted) return { bullet: false, spans: [{ text: line }] };
    const bullet = /^[-*] /.test(line);
    if (bullet) line = line.slice(2);
    const spans: Span[] = [];
    let end = 0;
    const markup = /\[([^\[\]]+)\]\(([^()]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
    for (const match of line.matchAll(markup)) {
      const start = match.index;
      if (start > end) spans.push({ text: line.slice(end, start) });
      const [, title, target, bold, italic] = match;
      const url = target ? noteLink(target) : undefined;
      spans.push(
        url
          ? { text: title, url }
          : bold
            ? { text: bold, emphasis: 'bold' }
            : italic
              ? { text: italic, emphasis: 'italic' }
              : { text: match[0] },
      );
      end = start + match[0].length;
    }
    if (end < line.length) spans.push({ text: line.slice(end) });
    return { bullet, spans };
  });
}
