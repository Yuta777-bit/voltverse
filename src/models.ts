type Model = {
  inputs: string[];
  defaults: number[];
  out: string;
  calc: (x: number, a: number, b: number, c: number) => number;
  second?: (x: number, a: number, b: number, c: number) => number;
};
export const models: Record<number, Model> = {
  12: {
    inputs: ["Time (s)", "V (V)", "R (Ω)", "C (µF)"],
    defaults: [1, 12, 1000, 1000],
    out: "Voltage (V)",
    calc: (x, a, b, c) => a * (1 - Math.exp((-1e6 * x) / b / c)),
  },
  13: {
    inputs: ["Time (s)", "V (V)", "R (Ω)", "L (H)"],
    defaults: [0.1, 12, 10, 1],
    out: "Current (A)",
    calc: (x, a, b, c) => (a * (1 - Math.exp((-x * b) / c))) / b,
  },
  16: {
    inputs: ["Vp (V)", "Ns (turns)", "Np (turns)"],
    defaults: [220, 50, 500],
    out: "Vs (V)",
    calc: (x, a, b) => (x * a) / b,
  },
  17: {
    inputs: ["V (V)", "P (W)"],
    defaults: [200, 40],
    out: "Rc (Ω)",
    calc: (x, a) => (x * x) / a,
  },
  18: {
    inputs: ["I (A)", "P (W)"],
    defaults: [5, 50],
    out: "Req (Ω)",
    calc: (x, a) => a / x / x,
  },
  19: {
    inputs: ["I (A)", "V (V)", "R (Ω)", "k (V·s/rad)"],
    defaults: [4, 24, 1, 0.2],
    out: "Speed (rad/s)",
    calc: (x, a, b, c) => (a - b * x) / c,
  },
  20: {
    inputs: ["Speed (rad/s)", "k (V·s/rad)"],
    defaults: [100, 0.2],
    out: "EMF (V)",
    calc: (x, a) => x * a,
  },
  21: {
    inputs: ["Line voltage (V)", "R (Ω)"],
    defaults: [400, 20],
    out: "Delta line current (A)",
    calc: (x, a) => (Math.sqrt(3) * x) / a,
    second: (x, a) => x / Math.sqrt(3) / a,
  },
  22: {
    inputs: ["H (A/m)", "Bs (T)", "Hc (A/m)", "a (A/m)"],
    defaults: [100, 1.5, 20, 25],
    out: "B+ (T)",
    calc: (x, a, b, c) => a * Math.tanh((x + b) / c),
    second: (x, a, b, c) => a * Math.tanh((x - b) / c),
  },
  23: {
    inputs: ["V (V)", "Is (nA)", "n"],
    defaults: [0.6, 1, 2],
    out: "Current (A)",
    calc: (x, a, b) => a * 1e-9 * Math.expm1(x / b / 0.02585),
  },
  24: {
    inputs: ["Phase (°)", "Peak (V)"],
    defaults: [270, 10],
    out: "Voltage (V)",
    calc: (x, a) => Math.max(0, a * Math.sin((x * Math.PI) / 180)),
  },
  25: {
    inputs: ["Phase (°)", "Peak (V)"],
    defaults: [270, 10],
    out: "Voltage (V)",
    calc: (x, a) => Math.abs(a * Math.sin((x * Math.PI) / 180)),
  },
};
