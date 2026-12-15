import { Timer } from "./Timer";
import { sameNets, connected } from "./learning";
import { useState } from "react";
import {
  Undo2,
  Redo2,
  Trash2,
  RotateCw,
  Play,
  Square,
  Save,
  Maximize,
  RefreshCw,
} from "lucide-react";
import {
  part,
  ports,
  library,
  solve,
  source,
  fmt,
  type Board,
  type Kind,
  type Reading,
} from "./solver";
import { Canvas } from "./Canvas";
import { Plot, Notebook, Check } from "./Notebook";
import { lessons, template, task } from "./missions";
import { useLab, ding, type Saved } from "./store";
const empty: Board = { parts: [], wires: [], hz: 50 };
export function Lab({ id, initial }: { id: number; initial?: Saved }) {
  const goal = id ? template(id) : empty;
  const { saved, patch } = useLab();
  const [challenge, mode] = useState(initial?.challenge ?? false);
  function setup(hard: boolean) {
    return { ...goal, wires: goal.wires.slice(0, hard ? 0 : -1) };
  }
  const [history, set] = useState<Board[]>([initial?.board ?? setup(false)]),
    [index, go] = useState(0);
  const board = history[index],
    { parts, wires, hz } = board;
  const [selected, select] = useState(""),
    [zoom, scale] = useState(1),
    [resetKey, refresh] = useState(0);
  const [running, run] = useState(false),
    [note, say] = useState(""),
    [full, expand] = useState(false);
  const [records, record] = useState<
    { input: string; label: string; y: number }[]
  >(initial?.records ?? []);
  const p = parts.find((t) => t.id === selected);
  const ac = parts.some((t) => t.k === "AC");
  function stop() {
    run(false);
    say("");
  }
  function edit(b: Board) {
    set([...history.slice(0, index + 1), b]);
    go(index + 1);
    stop();
  }
  function reset(hard: boolean) {
    mode(hard);
    edit(setup(hard));
    record([]);
    select("");
    refresh(resetKey + 1);
    scale(1);
  }
  function add(x: number, y: number, k: string) {
    if (!Object.hasOwn(library, k)) return;
    let i = 1;
    while (parts.some((t) => t.id === k + i)) i++;
    const q = part(k as Kind, x, y, k + i);
    edit({ ...board, parts: [...parts, q] });
    select(q.id);
  }
  function update(data: Partial<(typeof parts)[number]>) {
    edit({
      ...board,
      parts: parts.map((t) => (t === p ? { ...t, ...data } : t)),
    });
  }
  function remove() {
    edit({
      ...board,
      parts: parts.filter((t) => t !== p),
      wires: wires.filter((w, i) =>
        p ? !ports(p).some((t) => w.includes(t)) : selected !== "#" + i,
      ),
    });
    select("");
  }
  const missing = goal.wires.find((pair) => !connected(wires, pair));
  const matches = id && sameNets(goal, board);
  let rows: Reading[] = [],
    error = "";
  try {
    rows = solve(board);
  } catch (e) {
    error = (e as Error).message;
  }
  const s = rows.find((r) => source(r.p)),
    probe =
      rows.find((r) => r.p === p) ?? rows.find((r) => r.p.k === "Scope") ?? s;
  const question = matches && s ? task(id, rows) : null;
  const condition =
    matches && s
      ? parts.some((t) => source(t) && t.v <= 0)
        ? "Use positive source values for missions."
        : id === 10 && parts[2].v !== parts[3].v
          ? "Match R2 to R1."
          : id === 11 && Math.abs(rows[5].amp) > 1e-9
            ? "Balance the bridge by changing R4."
            : id === 14 && Math.abs(s.phase ?? 0) < 179.9
              ? "Tune frequency until source power factor reaches unity."
              : ""
      : "";
  function simulate() {
    if (running) {
      stop();
      return;
    }
    if (error) {
      say(error);
      return;
    }
    run(true);
    ding();
    say("");
    if (question && !condition)
      record([
        ...records,
        {
          input:
            parts
              .filter((t) => t.k !== "Ground")
              .map((t) => t.id + "=" + t.v + library[t.k][1])
              .join(", ") + (ac ? " " + hz + " Hz" : ""),
          label: question[0],
          y: question[1],
        },
      ]);
  }
  function save() {
    const name = prompt(
      "Save as a new circuit",
      initial?.name ?? (id ? lessons[id - 1][0] : "My circuit"),
    );
    if (name?.trim()) {
      patch({
        saved: [
          { saveId: crypto.randomUUID(), name, id, board, challenge, records },
          ...saved,
        ],
      });
      say("Saved to this device.");
    }
  }
  const visible = running ? rows : [];
  return (
    <div className={full ? "full" : ""}>
      <div className="row wrap tools">
        <h2>{id ? lessons[id - 1][0] : "Free Circuit Sandbox"}</h2>
        {id > 0 && (
          <button onClick={() => reset(!challenge)}>
            {challenge ? "Switch to guided" : "Try challenge"}
          </button>
        )}
        <button onClick={save}>
          <Save />
          Save
        </button>
        <button title="Full-screen laboratory" onClick={() => expand(!full)}>
          <Maximize />
        </button>
        <button className="primary" onClick={simulate}>
          {running ? <Square /> : <Play />}
          {running ? "Stop" : "Run simulation"}
        </button>
      </div>
      {id > 0 && (
        <div className="panel guide">
          <strong>
            {challenge ? "Challenge" : "Lab assistant"} · {lessons[id - 1][2]}
          </strong>
          <p>
            {challenge
              ? "Wire the components independently and run the circuit."
              : missing
                ? "Tap the two mint terminals to join " +
                  missing.join(" and ") +
                  ". The a terminal is on the left or top before rotation beyond 90°."
                : "Run the circuit and calculate the requested reading. " +
                  lessons[id - 1][1]}
          </p>
          {challenge && <Timer />}
        </div>
      )}
      <div className="panel bench">
        <div className="row wrap tools">
          {Object.keys(library).map((k, i) => (
            <button
              key={k}
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", k)}
              onClick={() =>
                add(
                  120 + ((parts.length + i) % 4) * 165,
                  115 + (parts.length % 3) * 105,
                  k,
                )
              }
            >
              + {k}
            </button>
          ))}
        </div>
        <div className="row wrap tools">
          <button
            onClick={() => {
              refresh(resetKey + 1);
              scale(1);
            }}
          >
            Center
          </button>
          <button
            title="Undo"
            disabled={!index}
            onClick={() => {
              stop();
              go(index - 1);
              select("");
            }}
          >
            <Undo2 />
          </button>
          <button
            title="Redo"
            disabled={index === history.length - 1}
            onClick={() => {
              stop();
              go(index + 1);
              select("");
            }}
          >
            <Redo2 />
          </button>
          <button onClick={() => reset(challenge)}>
            <RefreshCw />
            Reset
          </button>
          <button onClick={() => scale(Math.max(0.35, zoom - 0.25))}>−</button>
          {Math.round(100 * zoom)}%
          <button onClick={() => scale(Math.min(3, zoom + 0.25))}>+</button>
          {ac && (
            <label>
              Hz{" "}
              <input
                type="number"
                value={hz}
                onChange={(e) => edit({ ...board, hz: +e.target.value })}
              />
            </label>
          )}
          {p && (
            <>
              <b>{p.id}</b>
              {["Switch", "Multimeter"].includes(p.k) ? (
                <button onClick={() => update({ v: 1 - p.v })}>
                  Toggle {p.k}
                </button>
              ) : (
                !["Ground", "Ammeter", "Voltmeter", "Scope"].includes(p.k) && (
                  <label>
                    {library[p.k][1]}{" "}
                    <input
                      type="number"
                      step="any"
                      value={p.v}
                      onChange={(e) => update({ v: +e.target.value })}
                    />
                  </label>
                )
              )}
              <button
                title="Rotate"
                onClick={() => update({ r: (p.r + 90) % 360 })}
              >
                <RotateCw />
              </button>
            </>
          )}
          {selected && (
            <button title="Delete selection" onClick={remove}>
              <Trash2 />
            </button>
          )}
        </div>
        {parts.some((t) => t.k === "LED" || t.k === "Diode") && (
          <p>
            DC approximation · fixed forward drop from a to b, zero reverse
            current. An LED glows green when conducting.
          </p>
        )}
        {parts.some((t) => t.k === "Transformer") && (
          <p>
            Ideal AC transformer · left winding primary, right secondary before
            rotation. Set Ns/Np. Connect a ground reference on each side.
          </p>
        )}
        {running && probe && !challenge && (
          <div className="meters row wrap">
            <b>
              {probe.p.id} · {ac ? "RMS" : "DC"}
            </b>
            <output>{fmt(probe.volt)} V</output>
            <output>{fmt(probe.amp)} A</output>
            <output>{fmt(probe.power)} W</output>
          </div>
        )}
        <Canvas
          key={resetKey}
          {...{ board, edit, select, selected, zoom, drop: add }}
          rows={visible}
          hint={challenge ? [] : (missing ?? [])}
        />
        <p role="status">
          {note ||
            "Tap or drag to add • Join two terminals • Select to edit • Drag background to pan"}
        </p>
      </div>
      {running && s && probe && (
        <>
          {!challenge && (
            <div className="panel scroll">
              <h3>
                Live instruments · {ac ? "AC RMS" : "DC"}{" "}
                {parts.filter(source).length === 1 &&
                  " · " +
                    (ac ? "|Z|" : "R") +
                    " = " +
                    fmt(Math.abs(s.volt / s.amp)) +
                    " Ω"}
              </h3>
              <p>
                Signed DC from a to b. Negative power indicates delivery. AC
                phase is voltage relative to current.
              </p>
              <table>
                <thead>
                  <tr>
                    {[
                      "Branch",
                      "Va (V)",
                      "Vb (V)",
                      "Drop (V)",
                      "I (A)",
                      "P (W)",
                      ...(ac ? ["φ (°)", "PF"] : []),
                    ].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.p.id}>
                      <td>{r.p.id}</td>
                      {[
                        r.va,
                        r.vb,
                        r.volt,
                        r.amp,
                        r.power,
                        ...(ac ? [r.phase, r.pf] : []),
                      ].map((v, i) => (
                        <td key={i}>{fmt(v)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <Plot
                label={"Scope · " + probe.p.id + " voltage (V) vs time (ms)"}
                data={Array.from({ length: 101 }, (_, i) => {
                  const t = (i * Math.PI) / 25;
                  return {
                    x: (i * 20) / (ac ? hz : 50),
                    y: ac
                      ? Math.SQRT2 *
                        (probe.u * Math.cos(t) - probe.v * Math.sin(t))
                      : probe.u,
                  };
                })}
              />
            </div>
          )}
          {!!id && (
            <div className="panel">
              {!matches
                ? "Restore the mission components and specified wire pairs using Reset or Guided mode."
                : condition ||
                  (question && (
                    <Check
                      key={index}
                      id={id}
                      label={question[0]}
                      target={question[1]}
                    />
                  ))}
            </div>
          )}
        </>
      )}
      {!!id && (
        <Notebook id={id}>
          <p>
            Reference connections ·{" "}
            {goal.wires.map((w) => w.join(" ↔ ")).join(", ")}
          </p>
          <p>
            Apparatus · {goal.parts.map((t) => t.k).join(", ")} and virtual
            wires
          </p>
          <h3>Procedure & calculations</h3>
          <p>
            Connect the diagram above. Run, vary a value, then repeat. Apply the
            formula to each observation using SI units.
          </p>
          {records.length && !challenge ? (
            <>
              <table>
                <thead>
                  <tr>
                    <th>Trial</th>
                    <th>Settings</th>
                    <th>{records[0].label}</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{r.input}</td>
                      <td>{fmt(r.y)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Plot
                label={records[0].label + " vs trial"}
                data={records.map((r, i) => ({ x: i + 1, y: r.y }))}
              />
              <p>
                Result · {records.at(-1)!.label} = {fmt(records.at(-1)!.y)}
              </p>
            </>
          ) : (
            <p>
              {challenge
                ? "Switch to Guided for observation tables."
                : "Run the mission circuit to record valid observations."}
            </p>
          )}
        </Notebook>
      )}
    </div>
  );
}
