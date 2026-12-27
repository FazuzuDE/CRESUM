// Canonical imported-workout identity shared by every platform. Keep the
// native and web snapshot modules' CSV export contract identical.
export function csvSourceWorkoutId(id: string): string | undefined {
  return /^csv1-[a-f0-9]{64}(?:-\d+)?$/.test(id) ? id.slice(0, 69) : undefined;
}
