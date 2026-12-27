/**
 * Sample-app tests: every sample runs, the chat assistant is
 * deterministic, caching counters behave, renderer smoke-tests in jsdom.
 */
import { describe, expect, it } from "vitest";
import { StreamlitRuntime } from "../src/engine/runtime";
import {
  SAMPLE_APPS,
  findSample,
  hawkerAssistant,
} from "../src/engine/sampleApps";
import { mountSample } from "../src/ui/render";

describe("sample apps", () => {
  it("every sample runs a clean first pass", () => {
    for (const app of SAMPLE_APPS) {
      const rt = new StreamlitRuntime(app);
      const run = rt.rerun();
      expect(run.elements.length).toBeGreaterThan(0);
    }
  });

  it("ids map from findSample", () => {
    expect(findSample("chat")?.name).toContain("chat");
    expect(findSample("nope")).toBeUndefined();
  });

  it("caching app: repeated runs hit the cache, reset clears it", () => {
    const rt = new StreamlitRuntime(findSample("caching")!);
    rt.rerun();
    rt.setValue("week", 3);
    // one miss on run 1, then hits for data + resource on run 2
    expect(rt.cacheStats().data.hits).toBeGreaterThanOrEqual(1);
    expect(rt.cacheStats().resource.hits).toBeGreaterThanOrEqual(1);
    rt.reset();
    expect(rt.cacheStats().data.hits).toBe(0);
    expect(rt.cacheStats().resource.hits).toBe(0);
    // run 1 after reset recomputes once — the app re-initializes itself
    expect(rt.session.get<number>("compute_calls", 0)).toBe(1);
  });

  it("session-state app: one click = one increment", () => {
    const rt = new StreamlitRuntime(findSample("session-state")!);
    rt.rerun();
    rt.clickButton("increment");
    rt.clickButton("increment");
    expect(rt.session.get<number>("count", 0)).toBe(2);
  });

  it("chat app: submitted text becomes a user turn plus an assistant turn", () => {
    const rt = new StreamlitRuntime(findSample("chat")!);
    rt.rerun();
    rt.setValue("chat_box", "Which stall is busiest?");
    const history = rt.session.get<{ role: string; text: string }[]>(
      "chat_history",
      [],
    );
    expect(history[history.length - 2]).toMatchObject({ role: "user" });
    expect(history[history.length - 1].role).toBe("assistant");
    expect(history[history.length - 1].text).toContain("Tian Tian");
  });
});

describe("hawkerAssistant", () => {
  it("answers the busiest-stall question deterministically", () => {
    expect(hawkerAssistant("Which stall is busiest?")).toContain(
      "Tian Tian Chicken Rice",
    );
  });
  it("answers week revenue lookups", () => {
    expect(hawkerAssistant("Revenue in W08?")).toContain("45,046");
  });
  it("falls back when it does not know", () => {
    expect(hawkerAssistant("who won the world cup")).toContain(
      "I only know the Hawker Insights sample dataset",
    );
  });
});

describe("renderer (jsdom)", () => {
  it("mounts the hello sample with sidebar, metrics and widgets", () => {
    document.body.textContent = "";
    const root = document.createElement("div");
    document.body.appendChild(root);
    const rt = new StreamlitRuntime(findSample("hello")!);
    mountSample(root, rt);
    expect(root.querySelector(".pg-sidebar")).not.toBeNull();
    expect(root.querySelector(".pg-metric")).not.toBeNull();
    expect(root.querySelectorAll("input[type=range]").length).toBe(1);
    expect(root.textContent).toContain("Hello, Hawker Insights");
  });

  it("a slider change reruns the app and updates the run badge", () => {
    document.body.textContent = "";
    const root = document.createElement("div");
    document.body.appendChild(root);
    const rt = new StreamlitRuntime(findSample("hello")!);
    mountSample(root, rt);
    const before = root.querySelector(".pg-status")?.textContent ?? "";
    const slider = root.querySelector("input[type=range]") as HTMLInputElement;
    slider.value = "4200";
    slider.dispatchEvent(new Event("change"));
    const after = root.querySelector(".pg-status")?.textContent ?? "";
    expect(after).not.toBe(before);
    expect(after).toContain("Run #2");
  });

  it("chat input submit appends a transcript turn to the DOM", () => {
    document.body.textContent = "";
    const root = document.createElement("div");
    document.body.appendChild(root);
    const rt = new StreamlitRuntime(findSample("chat")!);
    mountSample(root, rt);
    const input = root.querySelector(
      ".pg-chatform input",
    ) as HTMLInputElement;
    input.value = "How long is the queue?";
    (root.querySelector(".pg-chatform button") as HTMLButtonElement).click();
    expect(root.textContent).toContain("7.32 minutes");
    expect(root.querySelectorAll(".pg-chat-user").length).toBe(1);
  });
});
