import type { PerformanceOccurrence } from './exercise-performance';

// Calendar days avoid shifting the local day when the window crosses DST.
export function windowStart(now: number, weeks: number) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 7 * weeks + 1);
  return start.getTime();
}

export function weeklyLoads(
  entries: readonly PerformanceOccurrence[],
  now: number,
  weeks: 4 | 8,
) {
  const buckets = Array.from({ length: weeks }, (_, index) => ({
    start: windowStart(now, weeks - index),
    weight: undefined as number | undefined,
  }));
  for (const entry of entries) {
    if (entry.finishedAt > now) continue;
    const bucket = buckets.findLast((item) => item.start <= entry.finishedAt);
    if (!bucket) continue;
    for (const set of entry.sets) {
      if (set.weight > 0 && set.weight > (bucket.weight ?? 0))
        bucket.weight = set.weight;
    }
  }
  return buckets;
}
