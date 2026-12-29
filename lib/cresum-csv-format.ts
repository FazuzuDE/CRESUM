export const cresumCsvColumns = [
  'workout_id',
  'workout_name',
  'started_at_utc',
  'start_utc_offset_minutes',
  'start_time_zone',
  'finished_at_utc',
  'finish_utc_offset_minutes',
  'finish_time_zone',
  'workout_effort',
  'exercise_snapshot_id',
  'exercise_library_id',
  'exercise_name',
  'row_type',
  'set_id',
  'set_number',
  'drop_segment_id',
  'drop_segment_number',
  'set_type',
  'completed_at_utc',
  'weight_kg',
  'reps',
  'other_side_reps',
  'performed_to_failure',
  'observed_rest_after_ms',
  'cardio_duration_ms',
];

export const isCsvFormulaText = (value: string): boolean =>
  /^[\t\r\n]/.test(value) || /^\s*[=+\-@＝＋－＠]/u.test(value);

export const cresumCsvLoadColumn = 'load_evidence';
export const cresumCsvRestColumn = 'planned_rest_after_seconds';

export function expandCsvDecimal(value: number): string {
  const [mantissa, exponent] = Math.abs(value).toString().split('e');
  const [integer, fractional = ''] = mantissa.split('.');
  let decimal = mantissa;
  if (exponent !== undefined) {
    const point = integer.length + Number(exponent);
    const digits = integer + fractional;
    if (point <= 0) decimal = '0.' + '0'.repeat(-point) + digits;
    else if (point >= digits.length) decimal = digits.padEnd(point, '0');
    else decimal = digits.slice(0, point) + '.' + digits.slice(point);
  }
  return decimal;
}

// Keep accepted decimal text exact instead of rounding it through IEEE 754.
// This also retains historical canonical zero/leading/trailing-zero behavior.
export function canonicalCsvDecimalText(raw: string): string | undefined {
  const normalized = raw.trim().replace(',', '.');
  if (
    !/^\d+(?:\.\d+)?$/.test(normalized) ||
    !Number.isFinite(Number(normalized))
  )
    return undefined;
  const [whole, fraction = ''] = normalized.split('.');
  const integer = whole.replace(/^0+(?=\d)/, '');
  const decimal = fraction.replace(/0+$/, '');
  return integer + (decimal ? '.' + decimal : '');
}
