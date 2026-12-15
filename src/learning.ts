import { template, task, interactive } from "./missions.ts";
import { models } from "./models.ts";
import { solve, fmt, library, type Board } from "./solver.ts";
export function connected(wires: Board["wires"], [a, b]: [string, string]) {
  const visited = new Set([a]);
  for (const t of visited)
    for (const [u, v] of wires) {
      if (t === u) visited.add(v);
      if (t === v) visited.add(u);
    }
  return visited.has(b);
}
export function sameNets(a: Board, b: Board) {
  return (
    a.parts.length === b.parts.length &&
    a.parts.every((p, i) => p.id === b.parts[i].id && p.k === b.parts[i].k) &&
    [a, b].every((q, i) =>
      q.wires.every((w) => connected(i ? a.wires : b.wires, w)),
    )
  );
}
export function example(id: number) {
  if (!interactive(id)) {
    const m = models[id],
      [x, a, b, c] = m.defaults;
    return (
      m.inputs.map((t, i) => t + " = " + m.defaults[i]).join(", ") +
      " → " +
      m.out +
      " = " +
      fmt(m.calc(x, a, b, c))
    );
  }
  const b = template(id);
  if (id === 10) b.parts[3].v = 100;
  if (id === 11) b.parts[5].v = 100;
  if (id === 14) b.hz = 1000 / (2 * Math.PI);
  const [label, v] = task(id, solve(b));
  const steps = [
    "12 / 100",
    "0.12 + 0.06",
    "4 + 8",
    "100 + 200 × 300 / 500",
    "12 × 200 / 300",
    "0.18 × 200 / 300",
    "(12 + 6) / 100",
    "8 / (66.667 + 300)",
    "0.12 × 66.667 / 366.667",
    "12² / (4 × 100)",
    "(6 − 6) / 100",
    "",
    "",
    "12 / 100",
    "100 / √(100² + (10π)²)",
  ];
  return (
    b.parts
      .filter((t) => t.k !== "Ground")
      .map((t) => t.id + " = " + t.v + " " + library[t.k][1])
      .join(", ") +
    (id >= 14 ? ", " + fmt(b.hz) + " Hz" : "") +
    ". " +
    label +
    " = " +
    steps[id - 1] +
    " ≈ " +
    fmt(v)
  );
}
