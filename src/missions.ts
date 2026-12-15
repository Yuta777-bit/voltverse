import { part, type Board, type Reading } from "./solver.ts";
export const lessons = [
  [
    "Ohm’s Law",
    "V = IR",
    "Verify that current scales with voltage at fixed resistance.",
    "Double the voltage. What changes?",
    "Current doubles at constant resistance.",
  ],
  [
    "Kirchhoff’s Current Law",
    "I = I₁ + I₂",
    "Compare source current with the sum of two parallel branch currents.",
    "Why must currents balance?",
    "Charge cannot accumulate at an ideal junction.",
  ],
  [
    "Kirchhoff’s Voltage Law",
    "V = V₁ + V₂",
    "Compare two series drops with the supply voltage.",
    "Why do signed drops sum to zero?",
    "A closed loop returns to its starting potential.",
  ],
  [
    "Series & Parallel Resistance",
    "R = R₁ + R₂R₃/(R₂ + R₃)",
    "Find the resistance of a series element feeding a parallel pair.",
    "Which resistor carries all the current?",
    "The series resistor before the junction.",
  ],
  [
    "Voltage Divider",
    "V₂ = V R₂/(R₁ + R₂)",
    "Predict the output across R2 in an unloaded divider.",
    "What if R2 increases?",
    "The output approaches the supply voltage.",
  ],
  [
    "Current Divider",
    "I₁ = I R₂/(R₁ + R₂)",
    "Predict how much current goes into R1.",
    "Which branch draws more?",
    "The lower resistance draws more at equal voltage.",
  ],
  [
    "Superposition",
    "I = (V₁ + V₂)/R",
    "Set each source to zero in turn and add the individual currents.",
    "How is an ideal source disabled?",
    "Set it to zero volts, equivalent to a wire.",
  ],
  [
    "Thévenin’s Theorem",
    "Vth = V R₂/(R₁+R₂) · Rth = R₁ ∥ R₂",
    "Replace the divider by its open voltage and series resistance, then predict load current.",
    "How do you find Rth?",
    "Remove the load and zero the ideal voltage source. R1 and R2 are then parallel.",
  ],
  [
    "Norton’s Theorem",
    "In = V/R₁ · Rn = R₁ ∥ R₂",
    "Use a parallel current source equivalent to predict load current.",
    "How are the equivalents related?",
    "In = Vth/Rth.",
  ],
  [
    "Maximum Power Transfer",
    "P = V² RL/(R₁ + RL)²",
    "Vary R2 as the load to maximize its power.",
    "When is load power maximum?",
    "When R2 equals R1 for this DC network.",
  ],
  [
    "Wheatstone Bridge",
    "R₁/R₂ = R₃/R₄",
    "Balance the divider midpoints until R5 carries zero current.",
    "Why is the bridge current zero?",
    "Both ends of R5 have equal potential.",
  ],
  [
    "RC Charging",
    "V(t) = V(1 − exp(−t/RC))",
    "Observe ideal capacitor charging from zero.",
    "Voltage after one time constant?",
    "About 63.2% of the final voltage.",
  ],
  [
    "RL Step Response",
    "I(t) = V(1 − exp(−Rt/L))/R",
    "Observe current following a voltage step from rest.",
    "What sets the time constant?",
    "Inductance divided by resistance.",
  ],
  [
    "RLC Resonance",
    "f₀ = 1/(2π√LC)",
    "Tune a series RLC circuit to cancel reactances.",
    "What happens at resonance?",
    "The series impedance is purely resistive.",
  ],
  [
    "AC Power & Power Factor",
    "P = Vrms Irms cos φ",
    "Compare real and apparent power in a series RL load.",
    "Why is power factor below one?",
    "Inductance shifts the current behind the voltage.",
  ],
  [
    "Single-phase Transformer",
    "Vs = Vp Ns/Np",
    "Explore the ideal turns ratio.",
    "What is neglected?",
    "Leakage, winding resistance and core losses.",
  ],
  [
    "Transformer Open-circuit Test",
    "Rc = V²/P",
    "Estimate the shunt resistance assuming core loss dominates.",
    "Why omit copper loss?",
    "No-load winding current is small.",
  ],
  [
    "Transformer Short-circuit Test",
    "Req = P/I²",
    "Estimate equivalent winding resistance assuming copper loss dominates.",
    "Why omit core loss?",
    "This model assumes low applied voltage.",
  ],
  [
    "DC Motor Characteristics",
    "ω = (V − IR)/k",
    "Plot steady speed at constant flux without friction.",
    "What reduces speed?",
    "Armature resistance causes voltage drop under load.",
  ],
  [
    "DC Generator",
    "E = kω",
    "Find open-circuit EMF at constant flux.",
    "What if speed doubles?",
    "Induced voltage doubles.",
  ],
  [
    "Star & Delta",
    "IΔ / IY = 3",
    "Compare balanced line currents at equal line voltage and equal resistive branches.",
    "What is star phase voltage?",
    "Line voltage divided by √3.",
  ],
  [
    "Magnetic Hysteresis",
    "B± = Bs tanh((H ± Hc)/a)",
    "Trace a phenomenological major loop. No saturation history or minor loops.",
    "What is coercivity?",
    "The field magnitude needed to return flux density to zero.",
  ],
  [
    "Diode Characteristics",
    "I = Is (exp(V/nVT) − 1)",
    "Plot the ideal Shockley equation with VT = 25.85 mV. No breakdown or series resistance.",
    "What controls the slope?",
    "Thermal voltage and ideality factor.",
  ],
  [
    "Half-wave Rectifier",
    "v = max(0, Vm sin θ)",
    "Inspect an ideal diode feeding a resistive load.",
    "Which cycles pass?",
    "Only the positive half-cycles.",
  ],
  [
    "Full-wave Rectifier",
    "v = |Vm sin θ|",
    "Inspect an ideal bridge feeding a resistive load.",
    "What is the ripple frequency?",
    "Twice the input frequency.",
  ],
];
export const interactive = (id: number) => id <= 11 || id === 14 || id === 15;
export function template(id: number): Board {
  const parts = [
    part(id >= 14 ? "AC" : "Battery", 125, 210, "V1", 12, 90),
    part("Ground", 125, 385, "G"),
  ];
  const wires: Board["wires"] = [["V1b", "Ga"]];
  function add(
    i: number,
    x: number,
    y: number,
    a: string,
    b: string,
    v = 100,
    r = 90,
    k: Parameters<typeof part>[0] = "Resistor",
  ) {
    const name = k === "DC" ? "V2" : "R" + i;
    parts.push(part(k, x, y, name, v, r));
    wires.push([a, name + "a"], [name + "b", b]);
  }
  const top = "V1a",
    low = "V1b";
  if (id === 1) add(1, 490, 210, top, low);
  else if (id === 2 || id === 6) {
    add(1, 345, 210, top, low);
    add(2, 580, 210, top, low, 200);
  } else if (id === 11) {
    add(1, 310, 120, top, "R2a");
    add(2, 310, 300, "R1b", low);
    add(3, 630, 120, top, "R4a");
    add(4, 630, 300, "R3b", low, 200);
    add(5, 470, 210, "R1b", "R3b", 100, 0);
    wires.splice(7, 1);
    wires.splice(3, 1);
  } else if (id === 7) {
    add(1, 520, 210, "V2a", low);
    add(2, 320, 80, "R1a", top, 6, 180, "DC");
    wires.splice(3, 1);
  } else {
    const parallel = [4, 8, 9].includes(id);
    add(1, 300, 75, top, "R2a", 100, 0);
    add(
      2,
      parallel ? 425 : 585,
      210,
      "R1b",
      id === 14 ? "R3a" : low,
      id >= 14 ? 100 : 200,
      90,
      id >= 14 ? "Inductor" : "Resistor",
    );
    wires.splice(3, 1);
    if (parallel) add(3, 640, 210, "R2a", low, 300);
    if (id === 14) {
      add(3, 330, 345, "R2b", low, 10, 180, "Capacitor");
      wires.splice(4, 1);
    }
  }
  return { parts, wires, hz: 50 };
}
export function task(id: number, r: Reading[]) {
  const [s, a, b, c] = r;
  const current = Math.abs(s.amp);
  return (
    [
      ["Source current magnitude (A)", current],
      ["Sum of outgoing currents (A)", a.amp + (b?.amp ?? 0)],
      ["Sum of resistor drops (V)", a.volt + (b?.volt ?? 0)],
      ["Equivalent resistance (Ω)", Math.abs(s.volt) / current],
      ["R2 voltage (V)", b?.volt],
      ["R1 current (A)", a.amp],
      ["Combined resistor current (A)", a.amp],
      ["R3 load current (A)", c?.amp],
      ["R3 load current (A)", c?.amp],
      ["Matched load power (W)", b?.power],
      ["Balanced R5 current (A)", r[5]?.amp],
      [],
      [],
      ["Resonant current (A RMS)", current],
      ["Power factor", s.pf],
    ] as [string, number][]
  )[id - 1];
}
