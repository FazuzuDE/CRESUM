// Only portable IDs enter workout data. Never load a supplied URL or path.
export const coverIds = Array.from({ length: 20 }, (_, i) =>
  String(i + 1).padStart(2, '0'),
);

export function isPhotoId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(?:jpg|jpeg|png|heic|webp)$/i.test(
      value,
    )
  );
}

export function coverFields(value: unknown) {
  return typeof value === 'string' &&
    (coverIds.includes(value) || isPhotoId(value))
    ? { coverId: value }
    : {};
}
