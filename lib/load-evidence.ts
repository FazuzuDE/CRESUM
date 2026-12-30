import {
  readLoadSetup,
  compatibleEquipment,
  loadValid,
} from './equipment-load';
import { readCsvLoadOrigin } from './csv-load';
import type { WorkoutSet } from './workout-model';

export type LoadEvidence = Pick<WorkoutSet, 'loadSetup' | 'csvLoadOrigin'>;

export function loadEvidence(set: WorkoutSet): LoadEvidence | undefined {
  const { loadSetup, csvLoadOrigin } = set;
  if (!loadSetup && !csvLoadOrigin) return;
  return {
    ...(loadSetup ? { loadSetup } : {}),
    ...(csvLoadOrigin ? { csvLoadOrigin } : {}),
  };
}

// Never accept a source claim which disagrees with the stored mass.
export function readLoadEvidence(
  raw: unknown,
  id: string,
  weight: string,
): LoadEvidence | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
  const value = raw as Record<string, unknown>;
  if (
    Object.keys(value).some(
      (key) => key !== 'loadSetup' && key !== 'csvLoadOrigin',
    )
  )
    return;
  const loadSetup = readLoadSetup(value.loadSetup);
  if (
    value.loadSetup !== undefined &&
    (!loadSetup ||
      !compatibleEquipment(id, loadSetup) ||
      !loadValid({ loadSetup, weight }))
  )
    return;
  const csvLoadOrigin = readCsvLoadOrigin(
    value.csvLoadOrigin,
    id,
    weight,
    loadSetup,
  );
  if (value.csvLoadOrigin !== undefined && !csvLoadOrigin) return;
  if (loadSetup || csvLoadOrigin)
    return {
      ...(loadSetup ? { loadSetup } : {}),
      ...(csvLoadOrigin ? { csvLoadOrigin } : {}),
    };
}
