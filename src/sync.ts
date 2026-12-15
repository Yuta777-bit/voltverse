import type { Saved } from "./store";
import { library } from "./solver.ts";
import { badges, mergeProgress, studentLevel } from "./progress.ts";

export function decodeSaved(raw: unknown): Saved[] {
  if (raw === undefined) return [];
  if (typeof raw !== "string") throw Error("Invalid saves");
  const saves: Saved[] = JSON.parse(raw);
  if (
    !Array.isArray(saves) ||
    !saves.every(
      ({ saveId, name, id, challenge, board, records }) =>
        typeof saveId === "string" &&
        saveId.length > 0 &&
        typeof name === "string" &&
        Number.isInteger(id) &&
        id >= 0 &&
        id <= 25 &&
        typeof challenge === "boolean" &&
        Number.isFinite(board.hz) &&
        Array.isArray(board.parts) &&
        board.parts.every(
          (p) =>
            typeof p.id === "string" &&
            Object.hasOwn(library, p.k) &&
            [p.x, p.y, p.v, p.r].every(Number.isFinite),
        ) &&
        Array.isArray(board.wires) &&
        board.wires.every(
          (w) =>
            Array.isArray(w) &&
            w.length === 2 &&
            w.every((t) => typeof t === "string"),
        ) &&
        (records === undefined ||
          (Array.isArray(records) &&
            records.every(
              (r) =>
                typeof r.input === "string" &&
                typeof r.label === "string" &&
                Number.isFinite(r.y),
            ))),
    ) ||
    new Set(saves.map((s) => s.saveId)).size !== saves.length
  )
    throw Error("Invalid saves");
  return saves;
}

// Each save is immutable. Only apply local additions and removals since the last sync.
export function reconcile(
  local: { done: number[]; saved: Saved[]; syncedIds: string[] },
  remote?: Record<string, unknown>,
) {
  const server = decodeSaved(remote?.saved);
  const current = new Set(local.saved.map((s) => s.saveId));
  const known = new Set(local.syncedIds);
  const received = new Set(server.map((s) => s.saveId!));
  const saved = [
    ...local.saved.filter(
      (s) => !known.has(s.saveId!) && !received.has(s.saveId!),
    ),
    ...server.filter((s) => !known.has(s.saveId!) || current.has(s.saveId)),
  ];
  const done = mergeProgress(mergeProgress([], remote?.done), local.done);
  const data = {
    done,
    xp: done.length * 100,
    level: studentLevel(done.length),
    achievements: badges.map(([, ids]) => ids.every((id) => done.includes(id))),
    saved: JSON.stringify(saved),
  };
  return {
    data,
    saved,
    syncedIds: [...received],
    dirty:
      data.saved !== (remote?.saved ?? "[]") ||
      done.length !== mergeProgress([], remote?.done).length ||
      remote?.level !== data.level ||
      remote.xp !== data.xp ||
      JSON.stringify(remote.achievements) !== JSON.stringify(data.achievements),
  };
}
