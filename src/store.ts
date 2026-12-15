import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { get, set, del } from "idb-keyval";
import type { Board } from "./solver";
export const credit = "CREATED BY ANUJ KUMAR SHARMA";
export type Saved = {
  saveId?: string;
  board: Board;
  id: number;
  name: string;
  challenge: boolean;
  records?: { input: string; label: string; y: number }[];
};
type State = {
  done: number[];
  saved: Saved[];
  syncedIds: string[];
  light: boolean;
  quiet: boolean;
  sound: boolean;
  patch: (s: Partial<State>) => void;
};
export const useLab = create<State>()(
  persist(
    (update) => ({
      done: [],
      saved: [],
      syncedIds: [],
      light: false,
      quiet: matchMedia("(prefers-reduced-motion: reduce)").matches,
      sound: false,
      patch: (s) => update(s),
    }),
    {
      name: "voltverse-v1",
      skipHydration: true,
      storage: createJSONStorage(() => ({
        getItem: (k) => get(k).then((x) => x ?? null),
        setItem: (k, v) => set(k, v),
        removeItem: (k) => del(k),
      })),
    },
  ),
);
export function ding() {
  if (!useLab.getState().sound) return;
  const audio = new AudioContext(),
    o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = 720;
  g.gain.value = 0.06;
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.28);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + 0.3);
  o.onended = () => audio.close();
}
export function earn(id: number) {
  const { patch, done } = useLab.getState();
  if (!done.includes(id)) patch({ done: [...done, id] });
  ding();
}
