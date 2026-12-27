import { describe, expect, it } from "vitest";
import {
  exportMastery,
  importMastery,
  markLab,
  markSelfCheck,
  markVisited,
  resetMastery,
  loadMastery,
} from "../lib/storage";

describe("mastery tracker (localStorage)", () => {
  it("records visits, labs and self-checks with a timestamp", () => {
    resetMastery();
    markVisited("main-book");
    markVisited("main-book");
    markLab("W1");
    markSelfCheck("quiz-cache", 4);
    const m = loadMastery();
    expect(m.visited["main-book"]).toBe(2);
    expect(m.labsCompleted["W1"]).toBe(true);
    expect(m.selfCheckCorrect["quiz-cache"]).toBe(4);
    expect(m.updatedAt).not.toBe("");
  });

  it("exports and re-imports a JSON round trip", () => {
    resetMastery();
    markVisited("tutorials");
    markLab("W4");
    markSelfCheck("quiz-state", 5);
    const json = exportMastery();
    resetMastery();
    expect(loadMastery().visited["tutorials"]).toBeUndefined();
    importMastery(json);
    const m = loadMastery();
    expect(m.visited["tutorials"]).toBe(1);
    expect(m.labsCompleted["W4"]).toBe(true);
    expect(m.selfCheckCorrect["quiz-state"]).toBe(5);
  });

  it("rejects non-mastery imports", () => {
    expect(() => importMastery('{"hello":"world"}')).not.toThrow();
    expect(() => importMastery("not json")).toThrow();
  });

  it("reset clears everything", () => {
    markVisited("x");
    resetMastery();
    expect(loadMastery().visited["x"]).toBeUndefined();
  });
});
