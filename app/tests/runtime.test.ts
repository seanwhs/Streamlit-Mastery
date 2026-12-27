/**
 * Engine tests: rerun counting, session state, button semantics, reset.
 */
import { describe, expect, it } from "vitest";
import { StreamlitRuntime } from "../src/engine/runtime";
import type { AppDef } from "../src/engine/types";

const counterApp: AppDef = {
  id: "test-counter",
  name: "Counter",
  blurb: "test",
  tutorialPart: "part-02-widgets-and-state.md",
  run: (api) => {
    if (!api.session.has("count")) api.session.set("count", 0);
    if (api.button("go", "Go")) {
      api.session.set("count", api.session.get<number>("count", 0) + 1);
    }
    api.metric("count", String(api.session.get<number>("count", 0)));
    api.markdown(`hello ${api.textInput("name", "Name", "amy")}`);
    api.markdown(`min covers ${api.slider("covers", "Covers", 0, 100, 10)}`);
  },
};

describe("StreamlitRuntime", () => {
  it("runs the script once on construction rerun and counts runs", () => {
    const rt = new StreamlitRuntime(counterApp);
    const run = rt.rerun();
    expect(run.runId).toBe(1);
    expect(run.changedKey).toBeNull();
    expect(rt.runCount).toBe(1);
    expect(rt.widgetSpecs().map((w) => w.key)).toEqual(["go", "name", "covers"]);
  });

  it("reruns fully on a widget change and replays stored values", () => {
    const rt = new StreamlitRuntime(counterApp);
    rt.rerun();
    const run = rt.setValue("name", "ben");
    expect(run.runId).toBe(2);
    expect(run.changedKey).toBe("name");
    const texts = run.elements
      .filter((e) => e.kind === "markdown")
      .map((e) => (e as { text: string }).text);
    expect(texts[0]).toBe("hello ben");
    // untouched widgets keep defaults
    expect(rt.getValue("covers")).toBe(10);
  });

  it("buttons are transient: true during their run, false afterwards", () => {
    const rt = new StreamlitRuntime(counterApp);
    rt.rerun();
    const run = rt.clickButton("go");
    const metrics = run.elements.filter((e) => e.kind === "metric");
    expect((metrics[0] as { value: string }).value).toBe("1");
    expect(rt.getValue("go")).toBe(false);
  });

  it("session state survives reruns across many clicks", () => {
    const rt = new StreamlitRuntime(counterApp);
    rt.rerun();
    for (let i = 0; i < 3; i += 1) rt.clickButton("go");
    expect(rt.session.get<number>("count", 0)).toBe(3);
    expect(rt.runCount).toBe(4); // initial + 3 clicks
  });

  it("reset restores defaults, clears session and caches, restarts the counter", () => {
    const rt = new StreamlitRuntime(counterApp);
    rt.rerun();
    rt.setValue("name", "zoe");
    rt.clickButton("go");
    rt.reset();
    expect(rt.runCount).toBe(1);
    // the app's own script re-initializes its state on run 1 — count starts over
    expect(rt.session.get<number>("count", 0)).toBe(0);
    expect(rt.getValue("name")).toBe("amy");
    expect(rt.getValue("go")).toBe(false);
    const metrics = rt.rerun().elements.filter((e) => e.kind === "metric");
    expect((metrics[0] as { value: string }).value).toBe("0");
  });

  it("full rerun recomputes elements — no stale UI", () => {
    const rt = new StreamlitRuntime(counterApp);
    const first = rt.rerun();
    const second = rt.setValue("covers", 42);
    expect(second.elements.length).toBe(first.elements.length);
    const sliderMarkdown = second.elements.find(
      (e) => e.kind === "markdown" && (e as { text: string }).text.includes("42"),
    );
    expect(sliderMarkdown).toBeDefined();
  });
});
