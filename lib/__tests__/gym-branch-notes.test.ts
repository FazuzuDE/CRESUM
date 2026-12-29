import { editGyms, isGymProfiles, type GymProfiles } from '../gym-profiles';
const empty: GymProfiles = { profiles: [] };
const fresh = () =>
  editGyms(empty, { create: ' FitX ', note: ' Bilk ' }, () => 'a')!;
it('keeps normalized duplicate checks scoped to a branch', () => {
  const first = fresh();
  expect(first.profiles[0].note).toBe('Bilk');
  expect(
    editGyms(first, { create: 'fitx', note: ' BILK ' }, () => 'x'),
  ).toBeUndefined();
  expect(
    editGyms(first, { create: 'FitX', note: 'Altstadt' }, () => 'b')
      ?.selectedId,
  ).toBe('b');
});
it('keeps weights tied to ID through edits, reorder, selection and reload', () => {
  const first = editGyms(
    fresh(),
    { weight: { id: 'a', unit: 'kg', exerciseId: 'leg-press', value: 5 } },
    () => 'unused',
  )!;
  const two = editGyms(first, { create: 'FitX', note: 'Altstadt' }, () => 'b')!;
  const changed = editGyms(
    two,
    { rename: 'a', name: 'FitX', note: 'Bilk 2' },
    () => 'x',
  )!;
  const moved = editGyms(changed, { move: 'b', to: 0 }, () => 'x')!;
  const restored: GymProfiles = JSON.parse(JSON.stringify(moved));
  expect(isGymProfiles(restored)).toBe(true);
  expect(restored.selectedId).toBe('b');
  expect(restored.profiles[0].weights).toBeUndefined();
  expect(restored.profiles[1].weights?.['leg-press']?.kg).toBe(5);
  expect(first.profiles[0].note).toBe('Bilk');
  expect(
    editGyms(
      restored,
      { rename: 'b', name: 'FitX', note: 'Bilk 2' },
      () => 'x',
    ),
  ).toBeUndefined();
  expect(
    editGyms(restored, { select: undefined }, () => 'x')?.selectedId,
  ).toBeUndefined();
});
it('preserves notes on old saves and clears only an explicitly erased note', () => {
  const payload = { name: 'FitX', equipment: [], settings: {} };
  const saved = editGyms(fresh(), { id: 'a', save: payload }, () => 'x')!;
  expect(saved.profiles[0].note).toBe('Bilk');
  const cleared = editGyms(
    saved,
    { id: 'a', save: { ...payload, note: '  ' } },
    () => 'x',
  )!;
  expect(cleared.profiles[0].note).toBeUndefined();
  expect(isGymProfiles(cleared)).toBe(true);
  expect(isGymProfiles({ profiles: [{ ...payload, id: 'a', note: 17 }] })).toBe(
    false,
  );
  expect(
    editGyms(empty, { create: 'X', note: 'a'.repeat(501) }, () => 'x'),
  ).toBeUndefined();
});
