# VOLTVERSE — The Virtual Engineering Lab

**CREATED BY ANUJ KUMAR SHARMA**

Learn. Connect. Experiment. Innovate.

VoltVerse is a local-first React PWA for first-year BEE and EEE study. Guest labs need no account or API key. Optional Google login syncs missions, XP, achievements and saved circuits with observations using Firebase. See [LAUNCH.md](LAUNCH.md) for deployment and verification.

## Run locally

Use Node 24 and npm. From the parent workspace run `cd voltverse`. On Windows use npm.cmd if PowerShell blocks npm.ps1.

```sh
npm ci
npm run dev
```

Open the URL Vite prints, normally http://localhost:5173. For an offline-capable production preview run the following.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

Open http://localhost:4173. With preview listening on that port, run `npm run smoke` in another terminal on a computer with Microsoft Edge. Playwright launches a temporary headless profile and writes dashboard.png, mobile.png and lab.png. It exercises wiring, XP, print-to-PDF generation in memory, IndexedDB and offline navigation through the topic catalog.

## Installation and local data

Deploy the contents of dist at the root of an HTTPS origin. Localhost is also a secure context. Visit once online, allow service worker installation, and use the browser's Install app or Add to Home screen command where supported. Reopen the same origin for offline access. Development mode does not register the production worker. A phone needs a secure deployment for installation. A desktop LAN HTTP address is insufficient.

Progress, saved circuits, observations on saved missions and preferences use IndexedDB through Zustand. Saves are snapshots. New saves do not overwrite older copies. Clearing site data deletes the profile. Ports, browsers and devices have separate local storage. Google sign-in adds progress synchronization across devices. Unsaved work is discarded when leaving a circuit. Capacitor points to dist for a future native wrapper. There is no Android project or APK in this release.

## First experiment

1. Choose Start Experiment. On a fresh profile this opens Ohm’s Law.
2. Tap both highlighted terminals and run the circuit. A 12 V source across 100 Ω gives 0.12 A and 1.44 W dissipated. The source power is negative.
3. Enter 0.12 in the mission check. Each mission awards 100 XP once. Retries are unlimited. Change resistance and run again for another observation.
4. Use Save for a local snapshot. Use Print / Save PDF in the notebook and select A4. Check the circuit view before printing because it reflects the current canvas.
5. Try challenge resets the board with no wires. Reconnect the original terminals, calculate the requested value and optionally use the three-minute timer. Reset clears observations. The timer is for practice only.

## Sandbox and instruments

Tap a library item or drag it onto the grid. Select a symbol to adjust its value, rotate, toggle or delete it. Drag the background to pan. Center restores the default view. Tap two terminals for a wire or tap the same one twice to cancel. Crossings and visual overlaps do not join wires. Multiple wires can terminate at one pin. Select a wire and delete to disconnect. Editing stops measurements.

With zero rotation a is left and b is right. Positive DC current flows from a to b. A clockwise quarter turn puts a on top. A transformer has a,b on the primary and c,d on the secondary from top to bottom. Voltage probes are ideal open inputs. Current meters are zero-voltage sources. Select a branch to inspect its scope trace. The instrument page opens editable example circuits.

## Experiment map

| Numbers | Topics | Method |
| --- | --- | --- |
| 1–6 | Ohm, KCL, KVL, mixed series/parallel, voltage and current dividers | Editable DC MNA |
| 7–11 | Series source superposition, Thévenin, Norton, maximum power, Wheatstone balance | Editable DC MNA |
| 12–13 | RC charging and RL step | Closed-form zero-state response |
| 14–15 | Series RLC resonance and RL power factor | Editable AC phasor MNA |
| 16–18 | Transformer ratio, open and short tests | Ideal ratio, core-loss and copper-loss estimates |
| 19–21 | DC motor, generator, star/delta | Constant flux and balanced resistive loads |
| 22–25 | B-H branches, diode, half-wave and full-wave | Shifted tanh branches, Shockley and ideal rectification |

The 12 model pages provide editable inputs, apparatus block diagrams, sweep tables, plots and a prediction challenge. Their first input sets the sweep or phase. The second curves in 21 and 22 are separate plots. Sweeps vary one parameter with others fixed. Transformer test estimates are individual operating-point calculations. Varying voltage or current at fixed loss does not represent a measured machine characteristic.

## Architecture

- src/main.tsx and Art.tsx implement navigation, dashboard, custom SVG artwork and the learning catalog. Tailwind and style.css provide responsive layout, themes, reduced motion and A4 rules. Framer Motion handles transitions.
- src/Canvas.tsx handles pointer gestures and SVG symbols. Lab.tsx owns history, run state, guided wiring, challenges and instrument readings.
- src/solver.ts merges wired terminals, chooses the common ground, stamps admittance and source constraints, and solves the augmented real/imaginary system by pivoted elimination. DC uses the same representation with zero susceptance. Source voltage uses RMS in AC. C is entered in µF and L in mH. The solver uses jωC and 1/(jωL). Complex power uses V times conjugate I. Power factor is the magnitude of real over apparent power. Single-source impedance is reported as magnitude. A dash denotes undefined or non-finite ratios.
- src/missions.ts defines tasks, formulas and reference circuits. learning.ts compares terminal connectivity and supplies worked examples. Notebook.tsx renders Recharts graphs, answer checks and reports. models.ts contains the standalone educational equations.
- src/store.ts persists preferences, progress and circuit snapshots. vite.config.ts generates the application manifest and precaches local assets including lazy chunks.

## Limits

Intended for virtual study only. Dense elimination targets small, well-conditioned circuits. Every terminal must be wired. All grounds share one reference. Conflicting or redundant ideal constraints and floating networks may share a singular-matrix diagnostic. AC sources use one frequency and zero input phase. Mixed AC/DC, general switching transients, magnetic saturation in the transformer and arbitrary generator shapes are unsupported.

The four-terminal AC transformer enforces Vs = (Ns/Np) Vp and inverse current scaling without losses. Both windings need a reference. DC diodes and LEDs use up to five fixed-drop devices with on/off state enumeration. There is no reverse breakdown or brightness model. The separate Shockley lesson uses an exponential equation. The B-H lesson illustrates two branches without memory. Component animations indicate direction only.

Mission validation accepts alternate wiring within the same terminal nets on the original parts. It does not recognize arbitrary functionally equivalent redesigns. Standalone models use block diagrams and parameter controls instead of editable circuits. Device-specific installation and print pagination need real-device review. See DEVELOPMENT_STATUS.md.
