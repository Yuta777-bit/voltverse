export const library = {
  Battery: [12, "V"],
  DC: [6, "V"],
  AC: [10, "V RMS"],
  Resistor: [100, "Ω"],
  Switch: [1, "closed"],
  Ground: [0, ""],
  Ammeter: [0, "A"],
  Voltmeter: [0, "V"],
  Multimeter: [0, "V"],
  Scope: [0, "V"],
  Capacitor: [10, "µF"],
  Inductor: [100, "mH"],
  Diode: [0.7, "Vf"],
  LED: [2, "Vf"],
  Transformer: [0.5, "Ns/Np"],
} as const;
export type Kind = keyof typeof library;
export type Part = {
  id: string;
  k: Kind;
  v: number;
  x: number;
  y: number;
  r: number;
};
export type Board = { parts: Part[]; wires: [string, string][]; hz: number };
export function part(
  k: Kind,
  x: number,
  y: number,
  id: string,
  v: number = library[k][0],
  r = 0,
): Part {
  return { id, k, x, y, v, r };
}
export const ports = (p: Part) =>
  p.k === "Transformer"
    ? ["a", "b", "c", "d"].map((t) => p.id + t)
    : p.k === "Ground"
      ? [p.id + "a"]
      : [p.id + "a", p.id + "b"];
export const source = (p: Part) => ["Battery", "DC", "AC"].includes(p.k);
const ideal = (p: Part) =>
  p.k === "Transformer" ||
  source(p) ||
  p.k === "Ammeter" ||
  (p.k === "Switch" && p.v === 1) ||
  (p.k === "Multimeter" && p.v === 1);
function eliminate(m: number[][]) {
  const n = m.length;
  for (let i = 0; i < n; i++) {
    let j = i;
    for (let k = i + 1; k < n; k++)
      if (Math.abs(m[k][i]) > Math.abs(m[j][i])) j = k;
    [m[i], m[j]] = [m[j], m[i]];
    const d = m[i][i];
    if (Math.abs(d) < 1e-12)
      throw Error(
        "Floating node or conflicting ideal sources. Check the ground return and remove parallel sources or meter loops.",
      );
    for (let l = i; l <= n; l++) m[i][l] /= d;
    for (let k = 0; k < n; k++)
      if (k !== i) {
        const f = m[k][i];
        for (let l = i; l <= n; l++) m[k][l] -= m[i][l] * f;
      }
  }
  return m.map((row) => row[n]);
}
export function solve(board: Board) {
  const diodes = board.parts.filter((p) => p.k === "Diode" || p.k === "LED");
  if (!diodes.length) return linear(board, new Set());
  if (board.parts.some((p) => p.k === "AC"))
    throw Error("Constant-drop diodes and LEDs support DC only.");
  if (diodes.length > 5)
    throw Error("Use at most five DC diodes or LEDs per circuit.");
  let message = "";
  for (let mask = 0; mask < 2 ** diodes.length; mask++) {
    const on = new Set(diodes.filter((_, i) => mask & (1 << i)));
    try {
      const rows = linear(board, on);
      if (
        rows.every(
          (r) =>
            !diodes.includes(r.p) ||
            (on.has(r.p) ? r.amp >= -1e-10 : r.volt <= r.p.v + 1e-10),
        )
      )
        return rows;
    } catch (e) {
      message = (e as Error).message;
    }
  }
  throw Error(
    "No consistent diode operating point. Add series resistance and check wiring. " +
      message,
  );
}
function linear({ parts, wires, hz }: Board, on: Set<Part>) {
  const nodes = new Map(parts.flatMap(ports).map((t) => [t, t]));
  function root(t: string): string {
    const next = nodes.get(t);
    if (!next) throw Error("Unknown terminal");
    return next === t ? t : root(next);
  }
  const join = (a: string, b: string) => nodes.set(root(a), root(b));
  const grounds = parts.filter((p) => p.k === "Ground");
  if (!grounds.length) throw Error("Add a ground to set the 0 V reference.");
  const ref = grounds[0].id + "a";
  for (const g of grounds) join(ref, g.id + "a");
  for (const w of wires) join(...w);
  const sources = parts.filter(source);
  if (!sources.length) throw Error("Add a voltage source.");
  const ac = sources.some((p) => p.k === "AC");
  if (ac && sources.some((p) => p.k !== "AC"))
    throw Error("Use AC or DC sources separately.");
  if (!(hz > 0 && hz <= 1e6))
    throw Error("Use a frequency above 0 and up to 1 MHz.");
  for (const p of parts) {
    if (!Object.hasOwn(library, p.k)) throw Error("Unsupported component.");
    if (
      !Number.isFinite(p.v) ||
      Math.abs(p.v) > 1e9 ||
      ([
        "Resistor",
        "Inductor",
        "Capacitor",
        "Transformer",
        "LED",
        "Diode",
      ].includes(p.k) &&
        p.v <= 0)
    )
      throw Error(
        "Use finite values up to 10⁹ and positive passive values, drops and turns ratios.",
      );
    if (!ac && p.k === "Transformer")
      throw Error(
        "The ideal transformer needs AC and a reference on both windings.",
      );
    if (!ac && ["Inductor", "Capacitor"].includes(p.k))
      throw Error(
        "Use an AC source for L or C. DC transients use the learning models.",
      );
    if (p.k !== "Ground" && root(p.id + "a") === root(p.id + "b"))
      throw Error("Short circuit across " + p.id + ". Remove the bypass wire.");
    for (const t of ports(p))
      if (!wires.some((w) => w.includes(t)))
        throw Error("Connect the loose terminal on " + p.id + ".");
  }
  const names = [...new Set([...nodes.keys()].map(root))].filter(
    (x) => x !== root(ref),
  );
  const vs = parts.filter((p) => ideal(p) || on.has(p)),
    n = names.length + vs.length;
  const m = Array.from(
    { length: 2 * n },
    () => Array(2 * n + 1).fill(0) as number[],
  );
  function stamp(i: number, j: number, a: number, b = 0) {
    if (i < 0 || j < 0) return;
    m[i][j] += a;
    m[i + n][j + n] += a;
    m[i][j + n] -= b;
    m[i + n][j] += b;
  }
  const branches = parts
    .filter((p) => p.k !== "Ground")
    .map((p) => {
      const [a, b, c, d] = ports(p).map((t) => names.indexOf(root(t)));
      const s = vs.includes(p) ? names.length + vs.indexOf(p) : -1;
      const g = p.k === "Resistor" ? 1 / p.v : 0,
        w = 2 * Math.PI * hz;
      const h =
        p.k === "Capacitor"
          ? w * p.v * 1e-6
          : p.k === "Inductor"
            ? -1000 / (w * p.v)
            : 0;
      if (s >= 0) {
        stamp(a, s, 1);
        stamp(s, a, 1);
        stamp(b, s, -1);
        stamp(s, b, -1);
        m[s][2 * n] = source(p) || on.has(p) ? p.v : 0;
        if (p.k === "Transformer") {
          const k = 1 / p.v;
          stamp(c, s, -k);
          stamp(s, c, -k);
          stamp(d, s, k);
          stamp(s, d, k);
        }
      } else {
        stamp(a, a, g, h);
        stamp(b, b, g, h);
        stamp(a, b, -g, -h);
        stamp(b, a, -g, -h);
      }
      const primary = { p, a, b, s, g, h, ratio: 1 };
      return p.k === "Transformer"
        ? [
            primary,
            {
              ...primary,
              p: { ...p, id: p.id + " sec" },
              a: c,
              b: d,
              ratio: -1 / p.v,
            },
          ]
        : [primary];
    });
  const x = eliminate(m);
  if (!x.every(Number.isFinite))
    throw Error("Numerical overflow. Reduce component values.");
  const at = (a: number, imag = 0) => (a < 0 ? 0 : x[a + imag * n]);
  return branches.flat().map(({ p, a, b, s, g, h, ratio }) => {
    const u = at(a) - at(b),
      v = at(a, 1) - at(b, 1),
      i = s < 0 ? g * u - h * v : ratio * x[s],
      j = s < 0 ? h * u + g * v : ratio * x[s + n];
    const mag = (a: number, b: number) => (ac ? Math.hypot(a, b) : a);
    const power = u * i + v * j,
      apparent = Math.hypot(u, v) * Math.hypot(i, j);
    return {
      p,
      a,
      b,
      va: mag(at(a), at(a, 1)),
      vb: mag(at(b), at(b, 1)),
      volt: mag(u, v),
      amp: mag(i, j),
      power,
      phase: apparent
        ? (Math.atan2(v * i - u * j, power) * 180) / Math.PI
        : null,
      pf: apparent ? Math.abs(power) / apparent : null,
      u,
      v,
    };
  });
}
export type Reading = ReturnType<typeof solve>[number];
export const fmt = (x: number | null) =>
  x === null || !Number.isFinite(x) ? "—" : String(+x.toPrecision(5));
