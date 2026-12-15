export function mergeProgress(local: number[], incoming: unknown): number[] {
  const ids = Array.isArray(incoming) ? incoming : [];
  return Array.from(
    new Set(
      [...local, ...ids].filter(
        (n) => Number.isInteger(n) && n >= 1 && n <= 25,
      ),
    ),
  );
}
