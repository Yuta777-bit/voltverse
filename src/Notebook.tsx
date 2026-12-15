import { useState, type ReactNode } from "react";
import {
  LineChart,
  Line,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { example } from "./learning";
import { lessons } from "./missions";
import { fmt } from "./solver";
import { credit, earn, useLab } from "./store";
export type Point = { x: number; y: number };
export function Plot({ data, label }: { data: Point[]; label: string }) {
  return (
    <div>
      <p>{label}</p>
      <ResponsiveContainer width="100%" height={195}>
        <LineChart
          data={data}
          margin={{ top: 12, right: 25, left: 8, bottom: 4 }}
        >
          <CartesianGrid stroke="#7788bb36" />
          <XAxis
            stroke="var(--muted)"
            dataKey="x"
            tickFormatter={fmt}
            minTickGap={25}
          />
          <YAxis stroke="var(--muted)" width={75} tickFormatter={fmt} />
          <Tooltip contentStyle={{ background: "#171933", color: "white" }} />
          <Line
            isAnimationActive={false}
            dataKey="y"
            stroke="#38bfe8"
            strokeWidth={2.5}
            dot={data.length < 16}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
export function Notebook({
  id,
  children,
}: {
  id: number;
  children: ReactNode;
}) {
  const [name, f, aim, q, a] = lessons[id - 1];
  return (
    <article className="panel book">
      <small>VIRTUAL SIMULATION RESULTS · EXPERIMENT {id}</small>
      <h2>{name}</h2>
      <p>{credit}</p>
      <h3>Aim & theory</h3>
      <p>{aim}</p>
      <strong>{f}</strong>
      <h3>Example calculation</h3>
      <p>{example(id)}</p>
      {children}
      <h3>Viva preparation</h3>
      <details>
        <summary>{q}</summary>
        <p>{a}</p>
      </details>
      <p className="printonly">
        {q} {a}
      </p>
      <p>
        Virtual apparatus only. Ideal models omit real equipment limits and
        hazards.
      </p>
      <button onClick={() => window.print()}>Print / Save PDF</button>
    </article>
  );
}
export function Check({
  id,
  label,
  target,
}: {
  id: number;
  label: string;
  target: number;
}) {
  const [answer, set] = useState(""),
    [message, say] = useState("");
  const done = useLab((s) => s.done.includes(id));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (
          Math.abs(+answer - target) <= Math.max(1e-8, Math.abs(target) * 0.01)
        ) {
          earn(id);
          say(done ? "Correct • already earned" : "Mission complete • +100 XP");
        } else say("Try again. Check SI units and signs.");
      }}
    >
      <label>
        {label}
        <input
          required
          type="number"
          step="any"
          placeholder="Within 1%"
          value={answer}
          onChange={(e) => {
            set(e.target.value);
            say("");
          }}
        />
      </label>
      <button className="primary">Check answer</button>
      <div role="status" key={message} className="result">
        {message}
      </div>
    </form>
  );
}
