import { useState } from "react";
import { models } from "./models";
import { Notebook, Check, Plot } from "./Notebook";
import { fmt } from "./solver";
const apparatus: Record<number, string[]> = {
  12: ["DC step", "Series R", "Capacitor C"],
  13: ["DC step", "Series R", "Inductor L"],
  16: ["AC primary", "Ideal core", "Secondary"],
  17: ["AC input", "Shunt branch", "Open output"],
  18: ["Low AC input", "Series branch", "Shorted output"],
  19: ["DC armature", "Motor", "Shaft speed"],
  20: ["Shaft speed", "Generator", "Open output"],
  21: ["3φ supply", "Y or Δ", "Equal R loads"],
  22: ["Field H", "Magnetic core", "Flux density B"],
  23: ["Bias voltage", "Junction", "Current meter"],
  24: ["AC sine", "Single diode", "Resistive load"],
  25: ["AC sine", "Diode bridge", "Resistive load"],
};
export function Model({ id }: { id: number }) {
  const m = models[id],
    [values, change] = useState(m.defaults);
  const [x, a, b, c] = values;
  const y = m.calc(x, a, b, c);
  const valid =
    values.every((v) => v > 0 && v <= 1e6) &&
    Number.isFinite(y) &&
    !(id === 19 && y < 0);
  const end = id >= 24 ? 360 : x;
  const data = Array.from({ length: 81 }, (_, i) => {
    const t =
      id === 22
        ? end * (i / 40 - 1)
        : end * (id === 18 ? (i + 8) / 88 : i / 80);
    return { x: t, y: m.calc(t, a, b, c) };
  });
  return (
    <Notebook id={id}>
      <h3>Educational model · idealized apparatus</h3>
      <p>
        Set the virtual inputs. Compare the calculated output with the sweep
        below. The first input sets the sweep endpoint or sample phase. Other
        parameters stay fixed.
      </p>
      <svg
        viewBox="0 0 480 64"
        style={{ maxWidth: 650, width: "100%" }}
        role="img"
        aria-label={apparatus[id].join(" to ")}
      >
        <path d="M120 32H360" stroke="currentColor" />
        {apparatus[id].map((s, i) => (
          <g key={s} transform={"translate(" + (i * 169 + 1) + ",9)"}>
            <rect
              width="140"
              height="46"
              rx="8"
              stroke="currentColor"
              fill="var(--bg)"
            />
            <text x="70" y="28" fill="currentColor" textAnchor="middle">
              {s}
            </text>
          </g>
        ))}
      </svg>
      <div className="row wrap">
        {m.inputs.map((s, i) => (
          <label key={s}>
            {s}
            <input
              type="number"
              step="any"
              value={values[i]}
              onChange={(e) =>
                change(values.map((v, j) => (i === j ? +e.target.value : v)))
              }
            />
          </label>
        ))}
      </div>
      {valid ? (
        <>
          <h2>
            {m.out} = {fmt(y)}
          </h2>
          <Plot data={data} label={m.out + " vs " + m.inputs[0]} />
          {m.second && (
            <Plot
              data={data.map((p) => ({ x: p.x, y: m.second!(p.x, a, b, c) }))}
              label={
                (id === 21 ? "Star current (A)" : "B− (T)") +
                " vs " +
                m.inputs[0]
              }
            />
          )}
          <table>
            <thead>
              <tr>
                <th>{m.inputs[0]}</th>
                <th>{m.out}</th>
              </tr>
            </thead>
            <tbody>
              {data
                .filter((_, i) => i % 10 === 0)
                .map((p, i) => (
                  <tr key={i}>
                    <td>{fmt(p.x)}</td>
                    <td>{fmt(p.y)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          <p>
            Result · {m.out} = {fmt(y)} at {m.inputs[0]} = {x}
          </p>
          <Check
            key={values.join()}
            id={id}
            label={"Predict " + m.out + " at half the first input"}
            target={m.calc(x / 2, a, b, c)}
          />
        </>
      ) : (
        <p>
          Use positive parameters up to 10⁶. Avoid overflow and negative motor
          speed.
        </p>
      )}
    </Notebook>
  );
}
