import { Account } from "./Account";
import { session, initialize } from "./session";
import { Install } from "./Install";
import { Policy, pages, Footer } from "./Policies";
import { example } from "./learning";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { motion, MotionConfig } from "framer-motion";
import {
  LayoutDashboard,
  CircuitBoard,
  FlaskConical,
  BookOpen,
  Calculator,
  Activity,
  Trophy,
  FolderOpen,
  Settings,
  Info,
  Menu,
  X,
  Zap,
  ArrowRight,
  Play,
  GraduationCap,
  Medal,
  ChevronRight,
  ChartNoAxesColumnIncreasing,
  Layers,
  Sun,
  Moon,
  Atom,
  RadioTower,
  CheckCircle2,
  Trash2,
  Target,
} from "lucide-react";

import "./style.css";
import { Chip, Diagram } from "./Art";
import { credit, useLab, type Saved } from "./store";
import { lessons, interactive, template } from "./missions";
const Lab = React.lazy(() => import("./Lab").then((m) => ({ default: m.Lab })));
const Model = React.lazy(() =>
  import("./Model").then((m) => ({ default: m.Model })),
);
const nav = [
  ["Dashboard", LayoutDashboard],
  ["Experiments", FlaskConical],
  ["Circuit Sandbox", CircuitBoard],
  ["Virtual Instruments", Activity],
  ["Learning Centre", BookOpen],
  ["Formula Library", Calculator],
  ["My Progress", ChartNoAxesColumnIncreasing],
  ["Achievements", Trophy],
  ["Saved Experiments", FolderOpen],
  ["Settings", Settings],
  ["About the Creator", Info],
] as const;
function Logo() {
  return (
    <div className="logo">
      <span>
        <Zap fill="white" />
      </span>
      VOLT<span>VERSE</span>
    </div>
  );
}
function App() {
  const path = location.pathname.replace(/\/$/, "");
  const policy = Object.hasOwn(pages, path);
  const identity = session((s) => s.name);
  const [page, set] = useState(path === "/about" ? 10 : policy ? 12 : 0),
    [id, choose] = useState(0),
    [saved, open] = useState<Saved>(),
    [side, drawer] = useState(false),
    [query, search] = useState(""),
    [tab, filter] = useState(0);
  const [splash, show] = useState(!sessionStorage.volt);
  const state = useLab(),
    { patch, done, light, quiet } = state;
  useEffect(() => {
    sessionStorage.volt = 1;
    const t = setTimeout(() => show(false), quiet ? 100 : 1250);
    return () => clearTimeout(t);
  }, [quiet]);
  function go(p: number, n = 0, s?: Saved, category = 0) {
    if (path) history.replaceState(null, "", "/");
    set(p);
    choose(n);
    open(s);
    drawer(false);
    search("");
    filter(category);
    window.scrollTo(0, 0);
  }
  function start(n: number) {
    go(11, n);
  }
  const count = done.length,
    next = lessons.findIndex((_, i) => !done.includes(i + 1)) + 1 || 1;
  const badges = [
    ["Ohm Master", [1]],
    ["Kirchhoff Champion", [2, 3]],
    ["Circuit Architect", [4, 7, 8, 9]],
    ["Voltage Explorer", [5, 6]],
    ["Transformer Specialist", [16, 17, 18]],
    ["Electrical Engineer", lessons.map((_, i) => i + 1)],
  ] as const;
  const earned = badges.filter(([, ids]) =>
    ids.every((n) => done.includes(n)),
  ).length;
  const level =
    count < 5 ? "Beginner" : count < 15 ? "Intermediate" : "Advanced";
  const progress = (
    <section className="panel progress">
      <div className="row between">
        <h3>Your progress</h3>
        <button
          className="link"
          aria-label="Open achievements"
          onClick={() => go(7)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="row stats">
        <div
          className="ring"
          style={{
            background:
              "conic-gradient(#8872ff " + 4 * count + "%,var(--line) 0)",
          }}
        >
          <div>
            <b>{count * 4}%</b>
            <span>Complete</span>
          </div>
        </div>
        <div className="numbers">
          {[
            [FlaskConical, count + " / 25", "Experiments"],
            [Zap, count * 100, "Total XP"],
            [Medal, earned, "Badges"],
          ].map(([Icon, v, l]) => {
            const I = Icon as typeof Zap;
            return (
              <div className="row" key={String(l)}>
                <I />
                <div>
                  <b>{String(v)}</b>
                  <p>{String(l)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="row between">
        <span>{level}</span>
        <small>{count * 100} / 2500 XP</small>
      </div>
      <progress max="25" value={count} />
    </section>
  );
  function card(n: number) {
    const [title, , aim] = lessons[n - 1];
    return (
      <button
        key={n}
        className={"mission panel color" + ((n - 1) % 3)}
        onClick={() => start(n)}
      >
        <div className="art">
          <small>
            {String(n).padStart(2, "0")} ·{" "}
            {interactive(n) ? "Circuit" : "Model"}
          </small>
          {n < 4 ? <Diagram id={n} /> : n <= 15 ? <Atom /> : <RadioTower />}
        </div>
        <div className="desc">
          <small>
            {n <= 15 ? "BEE" : "EEE"} ·{" "}
            {n < 7 ? "Beginner" : n < 16 ? "Intermediate" : "Advanced"}
          </small>
          <h3>{title}</h3>
          <p>{aim}</p>
          <div className="row between">
            <span className="row">
              {done.includes(n) ? (
                <>
                  <CheckCircle2 />
                  Completed
                </>
              ) : (
                <>
                  <Zap />
                  100 XP
                </>
              )}
            </span>
            <ArrowRight />
          </div>
        </div>
      </button>
    );
  }
  const library = (
    <>
      <div className="row wrap filters">
        {["All subjects", "BEE Laboratory", "EEE Laboratory"].map((t, i) => (
          <button
            key={i}
            className={tab === i ? "primary" : ""}
            onClick={() => filter(i)}
          >
            {t}
          </button>
        ))}
        <input
          type="search"
          placeholder="Search topics or formulas"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <div className="cards">
        {lessons.map(([name, f, aim, q, a], i) => {
          const n = i + 1;
          if (
            (tab === 1 && n > 15) ||
            (tab === 2 && n <= 15) ||
            ![name, f, aim]
              .join(" ")
              .toLowerCase()
              .includes(query.toLowerCase())
          )
            return null;
          return page === 1 ? (
            card(n)
          ) : (
            <section className="panel" key={i}>
              <small>
                {n <= 15 ? "BEE" : "EEE"} ·{" "}
                {n < 7 ? "Beginner" : n < 16 ? "Intermediate" : "Advanced"}
              </small>
              <h3>{name}</h3>
              <strong>{f}</strong>
              <p>{aim}</p>
              <details>
                <summary>Worked example</summary>
                <p>{example(n)}</p>
              </details>
              <details>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
              <button onClick={() => start(n)}>
                {interactive(n) ? "Open circuit" : "Explore model"}
                <ArrowRight />
              </button>
            </section>
          );
        })}
      </div>
    </>
  );
  return (
    <MotionConfig reducedMotion={quiet ? "always" : "never"}>
      <div
        className={(light ? "light " : "") + (quiet ? "quiet " : "") + "app"}
      >
        {splash && (
          <div className="splash" onClick={() => show(false)}>
            <Logo />
            <h3>THE VIRTUAL ENGINEERING LAB</h3>
            <progress />
            <small>{credit}</small>
          </div>
        )}
        {side && <div className="shade" onClick={() => drawer(false)} />}
        <aside className={side ? "open" : ""}>
          <Logo />
          {nav.map(([title, Icon], i) => (
            <React.Fragment key={title}>
              {[0, 4, 6, 9].includes(i) && (
                <small>
                  {
                    (
                      {
                        0: "Workspace",
                        4: "Learn",
                        6: "Personal",
                        9: "System",
                      } as Record<number, string>
                    )[i]
                  }
                </small>
              )}
              <button
                className={
                  page === i || (page === 11 && i === 1) ? "active" : ""
                }
                onClick={() => go(i)}
              >
                <Icon />
                {title}
              </button>
            </React.Fragment>
          ))}
          <div className="profile row">
            <span className="avatar">S</span>
            <div>
              <b>{identity ? "Student" : "Guest"}</b>
              <p>{level}</p>
            </div>
          </div>
        </aside>
        <main>
          <header className="row">
            <button className="mobile" onClick={() => drawer(!side)}>
              {side ? <X /> : <Menu />}
            </button>
            {page === 11 ? (
              <button onClick={() => go(1)}>← Experiments</button>
            ) : (
              <h2>{page === 12 ? pages[path][0] : nav[page][0]}</h2>
            )}
            <div className="row right">
              <span className="xp row">
                <Zap fill="currentColor" />
                {count * 100} XP
              </span>
              <button
                title="Toggle theme"
                onClick={() => patch({ light: !light })}
              >
                {light ? <Moon /> : <Sun />}
              </button>
              <button title="Settings" onClick={() => go(9)}>
                <Settings />
              </button>
            </div>
          </header>
          <React.Suspense fallback={<p>Opening virtual lab…</p>}>
            <motion.div
              className="content"
              key={page + "-" + id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {page === 12 && (
                <>
                  <Policy path={path} />
                  {path === "/account-deletion" && <Account deletion />}
                </>
              )}
              {page === 0 && (
                <>
                  <div className="hero">
                    <Chip />
                    <div className="copy">
                      <small>
                        <span />
                        THE VIRTUAL ENGINEERING LAB
                      </small>
                      <h1>
                        Welcome to <em>VoltVerse</em>
                      </h1>
                      <p>Learn. Connect. Experiment. Innovate.</p>
                      <div className="row wrap">
                        <button className="primary" onClick={() => start(next)}>
                          <Play fill="white" />
                          Start Experiment
                        </button>
                        <button onClick={() => go(2)}>
                          <CircuitBoard />
                          Free Circuit Sandbox
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="dashboard">
                    <div>
                      <div className="row between section">
                        <h2>Explore laboratories</h2>
                        <button className="link" onClick={() => go(1)}>
                          View all <ArrowRight />
                        </button>
                      </div>
                      <div className="labs">
                        {[Atom, RadioTower].map((Icon, i) => (
                          <button
                            key={i}
                            className={"panel row color" + i}
                            onClick={() => go(1, 0, undefined, i + 1)}
                          >
                            <span className="tile">
                              <Icon />
                            </span>
                            <div>
                              <h3>{i ? "EEE" : "BEE"} Laboratory</h3>
                              <p>{i ? "10" : "15"} experiments</p>
                            </div>
                            <ChevronRight />
                          </button>
                        ))}
                      </div>
                      <div className="row between section">
                        <h2>Starter missions</h2>
                        <button className="link" onClick={() => go(1)}>
                          All experiments <ArrowRight />
                        </button>
                      </div>
                      <div className="cards">{[1, 2, 3].map(card)}</div>
                    </div>
                    <div>
                      {progress}
                      <section className="panel quick">
                        <h3>Quick access</h3>
                        <Install />
                        <button onClick={() => go(9)}>
                          <GraduationCap />
                          {identity ? "My account" : "Guest / Google login"}
                          <ChevronRight />
                        </button>
                        {[5, 3, 8, 4].map((i) => {
                          const [label, Icon] = nav[i];
                          return (
                            <button key={i} onClick={() => go(i)}>
                              <Icon />
                              {label}
                              <ChevronRight />
                            </button>
                          );
                        })}
                      </section>
                    </div>
                  </div>
                </>
              )}
              {[1, 4, 5].includes(page) && library}
              {(page === 2 || page === 11) &&
                (interactive(id) ? (
                  <Lab id={id} initial={saved} />
                ) : (
                  <Model id={id} />
                ))}
              {page === 3 && (
                <div className="cards">
                  {[
                    "Ammeter",
                    "Voltmeter",
                    "Multimeter",
                    "Scope",
                    "DC",
                    "AC",
                  ].map((k, i) => (
                    <section key={k} className="panel">
                      <Activity />
                      <h3>
                        {
                          [
                            "Ammeter",
                            "Voltmeter",
                            "Digital multimeter",
                            "Oscilloscope",
                            "DC power supply",
                            "Sine generator",
                          ][i]
                        }
                      </h3>
                      <p>
                        {
                          [
                            "Ideal zero-resistance meter in series.",
                            "Ideal open input across a resistor.",
                            "Starts in voltage mode. Rewire in series before switching to A.",
                            "Measures voltage across the load. Select a branch to inspect its waveform.",
                            "Select V1 to adjust the voltage.",
                            "Edit RMS voltage and frequency for a sine wave.",
                          ][i]
                        }
                      </p>
                      <button
                        onClick={() => {
                          const b = template(i >= 3 && i !== 4 ? 15 : 1);
                          if (i === 4) b.parts[0].k = "DC";
                          if (i < 4) {
                            b.parts.push({
                              id: "M",
                              k: k as "Ammeter",
                              x: i === 0 ? 310 : 315,
                              y: i === 0 ? 100 : 210,
                              v: 0,
                              r: i === 0 ? 0 : 90,
                            });
                            if (!i) {
                              b.wires.splice(
                                1,
                                1,
                                ["V1a", "Ma"],
                                ["Mb", "R1a"],
                              );
                            } else
                              b.wires.push(
                                [i === 3 ? "R2a" : "R1a", "Ma"],
                                ["Mb", "V1b"],
                              );
                          }
                          go(2, 0, {
                            board: b,
                            id: 0,
                            name: k,
                            challenge: false,
                          });
                        }}
                      >
                        Open instrument <ArrowRight />
                      </button>
                    </section>
                  ))}
                </div>
              )}
              {page === 6 && (
                <>
                  {progress}
                  <div className="cards">{done.map(card)}</div>
                  <button className="primary" onClick={() => start(next)}>
                    Practice next mission
                  </button>
                </>
              )}
              {page === 7 && (
                <div className="cards">
                  {badges.map(([name, ids]) => (
                    <div className="panel" key={name}>
                      <Trophy />
                      <h3>{name}</h3>
                      <p>
                        {ids.every((n) => done.includes(n))
                          ? "Earned"
                          : "Complete missions " + ids.join(", ")}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              {page === 8 &&
                (state.saved.length ? (
                  state.saved.map((s, i) => (
                    <div className="panel row between" key={i}>
                      <button onClick={() => go(s.id ? 11 : 2, s.id, s)}>
                        <Layers />
                        {s.name}
                      </button>
                      <button
                        title="Remove save"
                        onClick={() => {
                          if (confirm("Remove this saved copy?"))
                            patch({
                              saved: state.saved.filter((_, j) => j !== i),
                            });
                        }}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  ))
                ) : (
                  <section className="panel">
                    <FolderOpen />
                    <h2>No experiments saved yet</h2>
                    <p>Use Save in the circuit editor to keep a local copy.</p>
                    <button onClick={() => go(2)}>Open sandbox</button>
                  </section>
                ))}
              {page === 9 && <Account />}
              {page === 9 && (
                <div className="panel">
                  {(["light", "sound", "quiet"] as const).map((key, i) => (
                    <label className="row between setting" key={key}>
                      {["Light theme", "Sound effects", "Reduce motion"][i]}
                      <input
                        type="checkbox"
                        checked={state[key]}
                        onChange={() => patch({ [key]: !state[key] })}
                      />
                    </label>
                  ))}
                  <Install />
                  <h3>Application information</h3>
                  <p>VoltVerse · 1.0 · Browser profile · Lightweight SVG lab</p>
                  <small>{credit}</small>
                </div>
              )}
              {page === 10 && (
                <section className="panel">
                  <GraduationCap />
                  <h1>Anuj Kumar Sharma</h1>
                  <p>
                    Anuj Kumar Sharma is the creator and developer of VoltVerse,
                    a virtual engineering laboratory for students learning
                    electrical circuits and machines.
                  </p>
                  <p>
                    <Target /> Learn. Connect. Experiment. Innovate.
                  </p>
                  <small>{credit}</small>
                </section>
              )}
              <Footer />
            </motion.div>
          </React.Suspense>
        </main>
      </div>
    </MotionConfig>
  );
}
void initialize().finally(() =>
  createRoot(document.getElementById("root")!).render(<App />),
);
