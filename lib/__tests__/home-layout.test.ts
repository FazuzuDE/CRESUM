import {
  defaultHomeLayout,
  parseHomeLayout,
  HomeLayoutRepository,
  HOME_LAYOUT_KEY,
} from '../home-layout';
import { resetLocalData } from '../local-data-reset';
import {
  createLocalBackup,
  parseLocalBackup,
  restoreLocalBackup,
} from '../local-backup';

it('keeps device preferences outside workout reset and backup/restore', async () => {
  const layout = defaultHomeLayout();
  layout.widgets.reverse();
  const raw = JSON.stringify(layout);
  const values = new Map([[HOME_LAYOUT_KEY, raw]]);
  const storage = {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: async (key: string) => {
      values.delete(key);
    },
  };
  const backup = await createLocalBackup(storage);
  expect(backup).not.toContain(HOME_LAYOUT_KEY);
  expect(Object.keys(JSON.parse(backup).data)).not.toContain('homeLayout');
  await resetLocalData(storage, async () => {});
  expect(values.get(HOME_LAYOUT_KEY)).toBe(raw);
  await restoreLocalBackup(storage, await parseLocalBackup(backup));
  expect(values.get(HOME_LAYOUT_KEY)).toBe(raw);
});

it('keeps saved order and hidden blocks while repairing missing, duplicate and retired IDs', () => {
  const layout = parseHomeLayout({
    version: 1,
    widgets: [
      { id: 'latest', visible: false },
      { id: 'retired', visible: true },
      { id: 'primary', visible: false },
      { id: 'latest', visible: true },
    ],
  });
  expect(layout.density).toBe('regular');
  expect(layout.widgets).toEqual([
    { id: 'latest', visible: false },
    { id: 'primary', visible: true },
    { id: 'week', visible: true },
    { id: 'summary', visible: true },
    { id: 'templates', visible: true },
  ]);
});

it.each([
  null,
  {},
  { version: 2, widgets: [] },
  { version: 1, widgets: 'bad' },
  { version: 1, widgets: [{ id: 'week', visible: 'false' }] },
])(
  'rejects invalid or future documents without silently rewriting them: %p',
  (value) => {
    expect(() => parseHomeLayout(value)).toThrow();
  },
);

it('persists only layout preferences and restores them with a fresh repository', async () => {
  const values = new Map<string, string>([['workouts', 'untouched']]);
  const storage = {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: async (key: string) => {
      values.delete(key);
    },
  };
  const repo = new HomeLayoutRepository(storage);
  expect(await repo.load()).toEqual(defaultHomeLayout());
  const layout = defaultHomeLayout();
  layout.widgets.reverse();
  layout.widgets.find((w) => w.id === 'summary')!.visible = false;
  layout.density = 'compact';
  await repo.save(layout);
  expect(await new HomeLayoutRepository(storage).load()).toEqual(layout);
  expect(values.get('workouts')).toBe('untouched');
  expect([...values.keys()]).toEqual(['workouts', HOME_LAYOUT_KEY]);
});

it('reports storage failures and preserves corrupt data until an explicit save', async () => {
  const storage = {
    getItem: jest.fn(async () => '{broken'),
    setItem: jest.fn(async () => {}),
    removeItem: jest.fn(async () => {}),
  };
  const repo = new HomeLayoutRepository(storage);
  await expect(repo.load()).rejects.toThrow();
  expect(storage.setItem).not.toHaveBeenCalled();
  storage.getItem.mockRejectedValueOnce(Error('disk'));
  await expect(repo.load()).rejects.toThrow();
  storage.setItem.mockRejectedValueOnce(Error('full'));
  await expect(repo.save(defaultHomeLayout())).rejects.toThrow();
});

it('accepts a write that threw after persisting the exact intended layout', async () => {
  let raw: string | null = JSON.stringify(defaultHomeLayout());
  const storage = {
    getItem: async () => raw,
    setItem: async (_key: string, value: string) => {
      raw = value;
      throw new Error('late write error');
    },
    removeItem: async () => {
      raw = null;
    },
  };
  const next = defaultHomeLayout();
  next.density = 'compact';
  const repo = new HomeLayoutRepository(storage);
  await expect(repo.save(next)).resolves.toEqual(next);
  expect(await repo.load()).toEqual(next);
});

it.each([
  null,
  '{broken',
  JSON.stringify({ version: 1, widgets: [{ id: 'week', visible: false }] }),
])(
  'restores exact previous bytes (including absent, corrupt and legacy) on silent truncation: %p',
  async (prior) => {
    let raw = prior;
    let fail = true;
    const storage = {
      getItem: async () => raw,
      setItem: async (_key: string, value: string) => {
        raw = fail ? value.slice(0, -4) : value;
        fail = false;
      },
      removeItem: async () => {
        raw = null;
      },
    };
    const next = defaultHomeLayout();
    next.density = 'compact';
    const repo = new HomeLayoutRepository(storage);
    await expect(repo.save(next)).rejects.toThrow('could not be verified');
    expect(raw).toBe(prior);
    await expect(repo.save(next)).resolves.toEqual(next);
    expect(await repo.load()).toEqual(next);
  },
);

it('does not attempt a write when the exact previous bytes cannot be read', async () => {
  const storage = {
    getItem: jest.fn(async () => {
      throw Error('unreadable');
    }),
    setItem: jest.fn(async () => {}),
    removeItem: jest.fn(async () => {}),
  };
  await expect(
    new HomeLayoutRepository(storage).save(defaultHomeLayout()),
  ).rejects.toThrow('unreadable');
  expect(storage.setItem).not.toHaveBeenCalled();
  expect(storage.removeItem).not.toHaveBeenCalled();
});

it('restores previous bytes after an uncertain readback, and does not report unverified recovery as success', async () => {
  const prior = JSON.stringify(defaultHomeLayout());
  const next = defaultHomeLayout();
  next.density = 'compact';
  let raw = prior;
  let reads = 0;
  let rejectRecovery = false;
  const storage = {
    getItem: async () => {
      if (++reads === 2) throw Error('unavailable readback');
      return raw;
    },
    setItem: async (_key: string, value: string) => {
      if (rejectRecovery && value === prior)
        throw Error('recovery unavailable');
      raw = value;
    },
    removeItem: async () => {},
  };
  const repo = new HomeLayoutRepository(storage);
  await expect(repo.save(next)).rejects.toThrow('could not be verified');
  expect(raw).toBe(prior);
  rejectRecovery = true;
  reads = 0;
  await expect(repo.save(next)).rejects.toThrow(
    'previous copy could not be verified',
  );
  // Storage is no longer guaranteed to hold the previous copy; no successful
  // result is returned. A subsequent read or explicit retry can recover it.
  expect(raw).toBe(JSON.stringify(next));
});

it('serializes saved layouts and does not read a partial document during recovery', async () => {
  const prior = JSON.stringify(defaultHomeLayout());
  let raw = prior;
  let release!: () => void;
  let entered!: () => void;
  const started = new Promise<void>((resolve) => {
    entered = resolve;
  });
  let first = true;
  const storage = {
    getItem: async () => raw,
    setItem: async (_key: string, value: string) => {
      if (first) {
        first = false;
        raw = value.slice(0, -4);
        await new Promise<void>((resolve) => {
          release = resolve;
          entered();
        });
      } else {
        raw = value;
      }
    },
    removeItem: async () => {},
  };
  const repo = new HomeLayoutRepository(storage);
  const a = defaultHomeLayout();
  a.density = 'compact';
  const b = defaultHomeLayout();
  b.widgets.reverse();
  const saveA = repo.save(a);
  const rejectA = expect(saveA).rejects.toThrow('could not be verified');
  await started;
  const saveB = repo.save(b);
  const load = repo.load();
  release();
  await rejectA;
  await expect(saveB).resolves.toEqual(b);
  await expect(load).resolves.toEqual(b);
});
