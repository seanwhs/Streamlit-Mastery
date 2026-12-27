/**
 * Rigor toggle persistence (Applied / Analytical / Deep-Dive).
 * Toggles live in localStorage and broadcast a custom event so every
 * listener (reader, future views) updates together. MIT licensed.
 */
import { useEffect, useState } from "react";
import type { RigorLevel } from "./content";

export const RIGOR_LEVELS: RigorLevel[] = ["Applied", "Analytical", "Deep-Dive"];
const KEY = "sm.rigor";

export type RigorState = Record<RigorLevel, boolean>;

const DEFAULTS: RigorState = { Applied: true, Analytical: true, "Deep-Dive": true };

export function loadRigor(): RigorState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<RigorState>;
    return {
      Applied: parsed.Applied ?? true,
      Analytical: parsed.Analytical ?? true,
      "Deep-Dive": parsed["Deep-Dive"] ?? true,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveRigor(state: RigorState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
  window.dispatchEvent(new CustomEvent("sm:rigor", { detail: state }));
}

export const RIGOR_EVENT = "sm:rigor";

export function useRigor(): [RigorState, (next: RigorState) => void] {
  const [state, setState] = useState<RigorState>(loadRigor);
  useEffect(() => {
    const onChange = (ev: Event): void => {
      setState((ev as CustomEvent<RigorState>).detail);
    };
    window.addEventListener(RIGOR_EVENT, onChange);
    return () => window.removeEventListener(RIGOR_EVENT, onChange);
  }, []);
  const update = (next: RigorState): void => {
    saveRigor(next);
    setState(next);
  };
  return [state, update];
}
