import { useRef, useState, type PointerEvent } from "react";
import {
  library,
  ports,
  fmt,
  type Board,
  type Part,
  type Reading,
} from "./solver";
function pin(p: Part, i: number) {
  if (p.k === "Transformer") {
    const x = i < 2 ? -62 : 62,
      y = i % 2 ? 26 : -26;
    return [p.x + [x, -y, -x, y][p.r / 90], p.y + [y, x, -y, -x][p.r / 90]];
  }
  const d = p.k === "Ground" ? 0 : i ? 62 : -62;
  return [
    p.x + d * Math.round(Math.cos((p.r * Math.PI) / 180)),
    p.y + d * Math.round(Math.sin((p.r * Math.PI) / 180)),
  ];
}
function shape(p: Part) {
  switch (p.k) {
    case "Transformer":
      return (
        <path d="M-62 -26H-26q24 6.5 0 13q24 6.5 0 13q24 6.5 0 13q24 6.5 0 13H-62M62 -26H26q-24 6.5 0 13q-24 6.5 0 13q-24 6.5 0 13q-24 6.5 0 13H62M-4 -27V27M4 -27V27" />
      );
    case "LED":
    case "Diode":
      return <path d="M-62 0H62M-16 -17V17L16 0ZM16 -17V17" />;
    case "Ground":
      return <path d="M0 0v14m-17 0h34m-28 7h22m-16 7h10" />;
    case "DC":
    case "Battery":
      return (
        <path d="M-62 0H-6M-6 -23V23M6 -12V12M6 0H62M-28 -14h12m-6 -6v12M16 -14h12" />
      );
    case "Resistor":
      return (
        <path d="M-62 0H-35l5 -12 10 24 10 -24 10 24 10 -24 10 24 10 -24 5 12H62" />
      );
    case "Capacitor":
      return <path d="M-62 0H-6M-6 -21V21M6 -21V21M6 0H62" />;
    case "Inductor":
      return (
        <path d="M-62 0H-36q9 -31 18 0q9 -31 18 0q9 -31 18 0q9 -31 18 0H62" />
      );
    case "Switch":
      return <path d={"M-62 0H-22L22 " + (p.v ? 0 : -25) + "M22 0H62"} />;
    default:
      return (
        <>
          <path d="M-62 0H-23M23 0H62" />
          <circle r="23" />
        </>
      );
  }
}
type Props = {
  board: Board;
  edit: (b: Board) => void;
  select: (s: string) => void;
  selected: string;
  hint: string[];
  rows: Reading[];
  zoom: number;
  drop: (x: number, y: number, k: string) => void;
};
export function Canvas({
  board,
  edit,
  select,
  selected,
  hint,
  rows,
  zoom,
  drop,
}: Props) {
  const [start, pick] = useState(""),
    [pan, move] = useState([0, 0]),
    [ghost, setGhost] = useState<Part>();
  const drag = useRef<{ p?: Part; x: number; y: number }>(undefined);
  const active = board.parts.some((p) => ports(p).includes(start)) ? start : "";
  function point(el: SVGSVGElement, x: number, y: number) {
    return new DOMPoint(x, y).matrixTransform(el.getScreenCTM()!.inverse());
  }
  function down(e: PointerEvent<SVGElement>, p?: Part) {
    e.stopPropagation();
    pick("");
    select(p?.id ?? "");
    const svg =
      e.currentTarget.ownerSVGElement ?? (e.currentTarget as SVGSVGElement);
    svg.setPointerCapture(e.pointerId);
    const a = point(svg, e.clientX, e.clientY);
    drag.current = { p, x: a.x - (p?.x ?? 0), y: a.y - (p?.y ?? 0) };
  }
  function connect(t: string) {
    if (!active) {
      pick(t);
      return;
    }
    if (
      t !== active &&
      !board.wires.some((w) => w.includes(t) && w.includes(active))
    )
      edit({ ...board, wires: [...board.wires, [active, t]] });
    pick("");
  }
  const parts = board.parts.map((p) => (ghost?.id === p.id ? ghost : p));
  const ends = Object.fromEntries(
    parts.flatMap((p) => ports(p).map((t, i) => [t, pin(p, i)])),
  );
  return (
    <svg
      className="canvas"
      viewBox={`${pan[0] + 380 - 380 / zoom} ${pan[1] + 220 - 220 / zoom} ${760 / zoom} ${440 / zoom}`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const a = point(e.currentTarget, e.clientX, e.clientY);
        drop(a.x, a.y, e.dataTransfer.getData("text/plain"));
      }}
      onPointerDown={(e) => down(e)}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const a = point(e.currentTarget, e.clientX, e.clientY);
        if (d.p)
          setGhost({
            ...d.p,
            x: Math.round((a.x - d.x) / 5) * 5,
            y: Math.round((a.y - d.y) / 5) * 5,
          });
        else move([pan[0] + d.x - a.x, pan[1] + d.y - a.y]);
      }}
      onPointerCancel={() => {
        drag.current = undefined;
        setGhost(undefined);
      }}
      onPointerUp={() => {
        if (ghost) edit({ ...board, parts });
        setGhost(undefined);
        drag.current = undefined;
      }}
    >
      {board.wires.map(([a, b], i) => {
        const [x, y] = ends[a],
          [u, v] = ends[b],
          mid = (x + u) / 2;
        const d = `M${x} ${y}H${mid}V${v}H${u}`;
        return (
          <g
            key={i}
            onPointerDown={(e) => {
              e.stopPropagation();
              select("#" + i);
              pick("");
            }}
            fill="none"
            stroke={selected === "#" + i ? "#ff9955" : "#31bdda"}
            strokeWidth="3"
          >
            <path d={d} stroke="transparent" strokeWidth="17" />
            <path d={d} />
          </g>
        );
      })}
      {parts.map((p) => {
        const row = rows.find((r) => r.p.id === p.id),
          meter = ["Voltmeter", "Multimeter", "Ammeter", "Scope"].includes(p.k);
        const unit = p.k === "Multimeter" && p.v ? "A" : library[p.k][1];
        const value = meter
          ? row
            ? fmt(unit === "A" ? row.amp : row.volt)
            : "—"
          : p.k === "Switch"
            ? p.v
              ? "ON"
              : "OFF"
            : String(p.v);
        return (
          <g
            key={p.id}
            transform={`translate(${p.x} ${p.y})`}
            stroke={
              p.k === "LED" && row && row.amp > 1e-10
                ? "#22ee7a"
                : selected === p.id
                  ? "#ffbd64"
                  : "currentColor"
            }
            strokeWidth="3"
            fill="none"
            onPointerDown={(e) => down(e, p)}
            style={{ cursor: "grab" }}
          >
            <g transform={`rotate(${p.r})`}>
              <rect
                x="-50"
                y="-28"
                width="100"
                height="56"
                fill="transparent"
                stroke="none"
              />
              {shape(p)}
              {row &&
                Math.abs(row.amp) > 1e-10 &&
                !board.parts.some((x) => x.k === "AC") && (
                  <path
                    className={row.amp > 0 ? "flow" : "flow reverse"}
                    d="M-53 17H53"
                    stroke="#43e4ac"
                    strokeDasharray="3 12"
                  />
                )}
            </g>
            <g
              stroke="none"
              fill="currentColor"
              textAnchor="middle"
              fontSize="16"
            >
              {(meter || p.k === "AC") && (
                <text y="6">{p.k === "AC" ? "∿" : unit}</text>
              )}
              {p.k !== "Ground" && (
                <text
                  x={p.r % 180 ? 32 : 0}
                  textAnchor={p.r % 180 ? "start" : "middle"}
                  y={p.r % 180 ? 6 : -32}
                >
                  {p.id} · {value}
                  {p.k === "Switch" ? "" : unit}
                </text>
              )}
            </g>
            {ports(p).map((t, i) => {
              const [x, y] = pin(p, i);
              return (
                <circle
                  key={t}
                  cx={x - p.x}
                  cy={y - p.y}
                  r="12"
                  fill={
                    active === t
                      ? "#ffad54"
                      : hint.includes(t)
                        ? "#5be9b9"
                        : "#121833"
                  }
                  stroke={active === t ? "orange" : "#68dffb"}
                  style={{ cursor: "crosshair" }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    connect(t);
                  }}
                >
                  <title>{t}</title>
                </circle>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
