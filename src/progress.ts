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

export const badges = [
  ["Ohm Master", [1]],
  ["Kirchhoff Champion", [2, 3]],
  ["Circuit Architect", [4, 7, 8, 9]],
  ["Voltage Explorer", [5, 6]],
  ["Transformer Specialist", [16, 17, 18]],
  ["Electrical Engineer", Array.from({ length: 25 }, (_, i) => i + 1)],
] as const;

export function studentLevel(count: number) {
  return count < 5 ? "Beginner" : count < 15 ? "Intermediate" : "Advanced";
}
