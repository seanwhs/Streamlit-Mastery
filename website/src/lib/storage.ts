/**
 * Mastery tracker: a localStorage record of what the learner has done —
 * visited content, completed labs, self-check results — with JSON
 * export/import and reset. MIT licensed.
 */
import { useCallback, useEffect, useState } from "react";

export interface Mastery {
  visited: Record<string, number>;
  labsCompleted: Record<string, boolean>;
  selfCheckCorrect: Record<string, number>;
  updatedAt: string;
}

const KEY = "sm.mastery";

export function emptyMastery(): Mastery {
  return { visited: {}, labsCompleted: {}, selfCheckCorrect: {}, updatedAt: "" };
}

export function loadMastery(): Mastery {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyMastery();
    const parsed = JSON.parse(raw) as Partial<Mastery>;
    return {
      visited: parsed.visited ?? {},
      labsCompleted: parsed.labsCompleted ?? {},
      selfCheckCorrect: parsed.selfCheckCorrect ?? {},
      updatedAt: parsed.updatedAt ?? "",
    };
  } catch {
    return emptyMastery();
  }
}

function persist(next: Mastery): Mastery {
  const stamped = { ...next, updatedAt: new Date().toISOString() };
  localStorage.setItem(KEY, JSON.stringify(stamped));
  return stamped;
}

export function markVisited(id: string): Mastery {
  const m = loadMastery();
  m.visited[id] = (m.visited[id] ?? 0) + 1;
  return persist(m);
}

export function markLab(id: string): Mastery {
  const m = loadMastery();
  m.labsCompleted[id] = true;
  return persist(m);
}

export function markSelfCheck(id: string, correct: number): Mastery {
  const m = loadMastery();
  m.selfCheckCorrect[id] = correct;
  return persist(m);
}

export function resetMastery(): Mastery {
  return persist(emptyMastery());
}

export function exportMastery(): string {
  return JSON.stringify(loadMastery(), null, 2);
}

export function importMastery(json: string): Mastery {
  const parsed = JSON.parse(json) as Partial<Mastery>;
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Not a mastery export");
  }
  const m: Mastery = {
    visited: parsed.visited ?? {},
    labsCompleted: parsed.labsCompleted ?? {},
    selfCheckCorrect: parsed.selfCheckCorrect ?? {},
    updatedAt: parsed.updatedAt ?? "",
  };
  return persist(m);
}

export function useMastery(): {
  mastery: Mastery;
  refresh: () => void;
} {
  const [mastery, setMastery] = useState<Mastery>(loadMastery);
  const refresh = useCallback((): void => setMastery(loadMastery()), []);
  useEffect(() => {
    const onChange = (): void => setMastery(loadMastery());
    window.addEventListener("storage", onChange);
    return () => window.removeEventListener("storage", onChange);
  }, []);
  return { mastery, refresh };
}

export function downloadJson(filename: string, text: string): void {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
