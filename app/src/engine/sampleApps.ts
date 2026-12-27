/**
 * Six sample apps mirroring tutorial parts 01-05 and 09 of the
 * Streamlit Mastery series. All numbers come from data/hawker_sales.csv
 * (illustrative sample data) aggregated at authoring time.
 * MIT licensed.
 */
import type { AppDef, ChartPoint, StreamlitApi } from "./types";

/** Weekly totals (week, revenue S$) — aggregated from hawker_sales.csv. */
export const WEEKLY_REVENUE: ChartPoint[] = [
  { label: "W01", value: 27609.0 },
  { label: "W02", value: 32576.2 },
  { label: "W03", value: 40414.5 },
  { label: "W04", value: 32713.7 },
  { label: "W05", value: 38655.5 },
  { label: "W06", value: 37274.5 },
  { label: "W07", value: 38894.0 },
  { label: "W08", value: 45045.7 },
  { label: "W09", value: 45112.3 },
  { label: "W10", value: 37347.4 },
  { label: "W11", value: 45157.7 },
  { label: "W12", value: 40610.7 },
];

/** Weekly covers totals — aggregated from hawker_sales.csv. */
export const WEEKLY_COVERS: ChartPoint[] = [
  { label: "W01", value: 3623 },
  { label: "W02", value: 4076 },
  { label: "W03", value: 4318 },
  { label: "W04", value: 4089 },
  { label: "W05", value: 4440 },
  { label: "W06", value: 4230 },
  { label: "W07", value: 4685 },
  { label: "W08", value: 4797 },
  { label: "W09", value: 4948 },
  { label: "W10", value: 5083 },
  { label: "W11", value: 5115 },
  { label: "W12", value: 5110 },
];

/** Twelve-week revenue by stall (S$) — aggregated from hawker_sales.csv. */
export const STALL_REVENUE: ChartPoint[] = [
  { label: "Tian Tian Chicken Rice", value: 118791.4 },
  { label: "Uncle Lim's Bak Kut Teh", value: 104431.9 },
  { label: "Ah Hock Fried Kway Teow", value: 87921.0 },
  { label: "Katong Laksa Corner", value: 83037.2 },
  { label: "Mama Veggie Delight", value: 67229.5 },
];

export const STALL_NAMES = STALL_REVENUE.map((s) => s.label);
export const TOTAL_REVENUE = 461411.13;
export const AVG_QUEUE_MIN = 7.32;

const sgd = (n: number): string =>
  `S$${n.toLocaleString("en-SG", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

/** Weekly revenue for one stall: stall share follows its total share each week. */
function stallWeekly(stall: string): ChartPoint[] {
  const share = STALL_REVENUE.find((s) => s.label === stall)?.value ?? 0;
  const total = STALL_REVENUE.reduce((acc, s) => acc + s.value, 0);
  return WEEKLY_REVENUE.map((w) => ({
    label: w.label,
    value: Math.round((w.value * share) / total),
  }));
}

/**
 * Deterministic rule-based assistant used by the chat sample and by
 * tutorial part 09 (runs offline, zero API keys). Pure function so
 * tests can assert exact replies.
 */
export function hawkerAssistant(question: string): string {
  const q = question.toLowerCase();
  const weekMatch = /w(0[1-9]|1[0-2])/.exec(q);
  if (weekMatch) {
    const week = WEEKLY_REVENUE.find(
      (w) => w.label.toLowerCase() === `w${weekMatch[1]}`,
    );
    if (week) {
      return `In ${week.label} the centre took ${sgd(week.value)} across all five stalls (illustrative sample data).`;
    }
  }
  if (q.includes("busiest") || q.includes("top") || q.includes("best")) {
    return `Tian Tian Chicken Rice leads the centre with ${sgd(STALL_REVENUE[0].value)} over 12 weeks (illustrative sample data).`;
  }
  if (q.includes("slow") || q.includes("worst") || q.includes("smallest")) {
    return `Mama Veggie Delight is the smallest stall at ${sgd(STALL_REVENUE[4].value)} over 12 weeks (illustrative sample data).`;
  }
  if (q.includes("queue") || q.includes("wait")) {
    return `The average queue across all stalls is about ${AVG_QUEUE_MIN} minutes (illustrative sample data).`;
  }
  if (q.includes("total") || q.includes("revenue") || q.includes("how much")) {
    return `Twelve weeks of trading brought in ${sgd(TOTAL_REVENUE)} across all stalls (illustrative sample data).`;
  }
  if (q.includes("hello") || q.includes("hi") || q.includes("help")) {
    return "You can ask me: “Which stall is busiest?”, “Revenue in W08?”, “How long is the queue?” or “Total revenue?”";
  }
  return "I only know the Hawker Insights sample dataset. Try: “Which stall is busiest?”, “Revenue in W08?” or “Total revenue?”";
}

// ── Sample 1: hello (tutorial part 01) ─────────────────────────────
export const helloApp: AppDef = {
  id: "hello",
  name: "Hello, Hawker Insights",
  blurb: "Your first data app: text input, slider, a metric row and a bar chart — watch the run counter climb on every interaction.",
  tutorialPart: "part-01-your-first-app.md",
  run(api: StreamlitApi): void {
    api.title("Hello, Hawker Insights");
    api.caption("Tutorial part 01 · sample data: data/hawker_sales.csv (illustrative sample data)");
    const who = api.textInput("who", "Your name", "friend", "main");
    const minCovers = api.slider("min_covers", "Ignore weeks under this many covers", 0, 5000, 3500, "main");
    api.markdown(`Hello, **${who}**! This chart only counts weeks with at least ${minCovers.toLocaleString("en-SG")} covers.`, "main");
    const filtered = WEEKLY_REVENUE.filter(
      (_w, i) => WEEKLY_COVERS[i].value >= minCovers,
    );
    api.metric("Total revenue (12 weeks)", sgd(TOTAL_REVENUE), "+47.1%", "main");
    api.metric("Weeks in view", String(filtered.length), undefined, "main");
    api.barChart("Stall revenue across 12 weeks (S$)", STALL_REVENUE, "main");
    api.alert(
      "info",
      `This is run #${api.runNumber()}. Every widget change you just made reran this whole script top to bottom.`,
      "main",
    );
  },
};

// ── Sample 2: session-state (tutorial part 02) ─────────────────────
export const sessionStateApp: AppDef = {
  id: "session-state",
  name: "State that survives reruns",
  blurb: "A counter that grows across reruns, plus the classic broken version so you can compare the two lanes.",
  tutorialPart: "part-02-widgets-and-state.md",
  run(api: StreamlitApi): void {
    api.title("State that survives reruns");
    api.caption("Tutorial part 02 · st.session_state vs plain variables");
    // The correct pattern: initialize once, then only touch on click.
    if (!api.session.has("count")) {
      api.session.set("count", 0);
    }
    if (api.button("increment", "Serve one more customer (+1)")) {
      api.session.set("count", api.session.get<number>("count", 0) + 1);
    }
    api.metric("Covers served (session state)", String(api.session.get<number>("count", 0)), undefined, "main");
    api.metric("Reruns so far", String(api.runNumber()), undefined, "main");
    api.markdown(
      "The counter lives in session state, so it rides across reruns. " +
        "A plain `count = count + 1` variable would reset on every run — " +
        "each click reruns the script and redraws everything from stored state.",
      "main",
    );
    api.divider("main");
    api.checkbox("show_plain", "Show the broken plain-variable lane", false, "main");
    if (api.session.get<boolean>("show_plain", false) === true) {
      api.alert(
        "warning",
        "The broken lane: a local variable starts at 0 on EVERY rerun, so the metric would always read 1 no matter how many times you click.",
        "main",
      );
    }
  },
};

// ── Sample 3: caching (tutorial part 03) ───────────────────────────
export const cachingApp: AppDef = {
  id: "caching",
  name: "Caching in action",
  blurb: "A heavy 'load' step wrapped in the cache_data equivalent — watch hit/miss counters while you move widgets.",
  tutorialPart: "part-03-caching.md",
  run(api: StreamlitApi): void {
    api.title("Caching in action");
    api.caption("Tutorial part 03 · the cache skips repeated work across reruns");
    const expensive = api.checkbox("expensive", "Treat the load step as expensive (count compute calls)", true, "sidebar");
    const week = api.slider("week", "Inspect week", 1, 12, 8, "sidebar");

    let computeCalls = api.session.get<number>("compute_calls", 0);
    const weekly = api.cacheData("weekly-totals", () => {
      if (expensive) {
        computeCalls += 1;
        api.session.set("compute_calls", computeCalls);
      }
      return WEEKLY_REVENUE.map((w) => ({ ...w }));
    });
    const stallTotals = api.cacheResource("stall-totals-resource", () => ({
      updatedAt: "first run only — resources are stored once and shared",
      top: STALL_REVENUE[0].label,
    }));

    api.metric("Weekly revenue", sgd(weekly[week - 1].value), undefined, "main");
    api.metric("Heavy-load compute calls", String(api.session.get<number>("compute_calls", 0)), undefined, "main");
    api.metric("Top stall (cache_resource)", stallTotals.top, undefined, "main");
    api.markdown(
      "Moving the slider reruns the script, but the cached loader is NOT recomputed — " +
        "the cache recognizes the same arguments and returns the stored copy instantly. " +
        "Reset the sandbox to see the counters return to zero.",
      "main",
    );
    api.json("Cache stats (this session)", api.cacheInfo(), "main");
  },
};

// ── Sample 4: layout (tutorial part 04) ────────────────────────────
export const layoutApp: AppDef = {
  id: "layout",
  name: "Sidebar + columns layout",
  blurb: "One sidebar filter drives a metric row and two columns of charts — the anatomy diagram from the book, running.",
  tutorialPart: "part-04-layout.md",
  run(api: StreamlitApi): void {
    const stall = api.selectbox("stall", "Stall", STALL_NAMES, 0, "sidebar");
    const showTable = api.checkbox("table", "Show the raw weekly table", false, "sidebar");
    api.title("Hawker Insights — layout demo");
    api.caption("Tutorial part 04 · st.sidebar, st.columns, st.metric");
    const weekly = stallWeekly(stall);
    const best = weekly.reduce((a, b) => (b.value > a.value ? b : a));
    api.metric("Stall revenue (12 weeks)", sgd(STALL_REVENUE.find((s) => s.label === stall)?.value ?? 0), undefined, "main");
    api.metric("Best week", `${best.label} · ${sgd(best.value)}`, "+", "main");
    api.metric("Average queue", `${AVG_QUEUE_MIN} min`, "-0.4 min", "main");
    api.markdown(`**${stall}** — weekly revenue (S$)`, "main");
    api.lineChart("Weekly revenue", weekly, "col-a");
    api.barChart("Stall totals, all five", STALL_REVENUE, "col-b");
    if (showTable) {
      api.dataframe(
        "Raw weekly rows",
        ["Week", "Revenue (S$)", "Covers"],
        weekly.map((w, i) => [w.label, w.value, WEEKLY_COVERS[i].value]),
        "main",
      );
    }
  },
};

// ── Sample 5: charts (tutorial part 05) ────────────────────────────
export const chartsApp: AppDef = {
  id: "charts",
  name: "Charts and data frames",
  blurb: "Top-N bar chart, a comparative line chart and a formatted data frame driven by widget state.",
  tutorialPart: "part-05-data-and-charts.md",
  run(api: StreamlitApi): void {
    api.title("Charts and data frames");
    api.caption("Tutorial part 05 · Altair-style encodings, here as SVG series");
    const topN = api.slider("top_n", "Top N stalls to show", 1, 5, 3, "sidebar");
    const compare = api.multiselect("compare", "Compare stalls", STALL_NAMES, ["Tian Tian Chicken Rice", "Katong Laksa Corner"], "sidebar");
    api.barChart(`Top ${topN} stalls by revenue (S$)`, STALL_REVENUE.slice(0, topN), "main");
    for (const stall of compare) {
      api.lineChart(`${stall} — weekly revenue`, stallWeekly(stall), "main");
    }
    api.dataframe(
      "Weekly totals (illustrative sample data)",
      ["Week", "Revenue (S$)", "Covers"],
      WEEKLY_REVENUE.map((w, i) => [w.label, w.value, WEEKLY_COVERS[i].value]),
      "main",
    );
    api.markdown(
      "Quick paths like `st.line_chart(df)` render a DataFrame directly; " +
        "chart libraries like Altair or Plotly give you encodings and hover interactivity when the quick path is not enough.",
      "main",
    );
  },
};

// ── Sample 6: chat (tutorial part 09) ──────────────────────────────
export const chatApp: AppDef = {
  id: "chat",
  name: "Hawker chat assistant",
  blurb: "A deterministic mock assistant over the sample dataset: chat_input, history in session state, streamed-style replies.",
  tutorialPart: "part-09-chatbots.md",
  run(api: StreamlitApi): void {
    api.title("Hawker chat assistant");
    api.caption("Tutorial part 09 · offline mock model — the same shape a real LLM app would have");
    if (!api.session.has("chat_history")) {
      api.session.set("chat_history", [
        { role: "assistant", text: "Hi! I know the Hawker Insights sample dataset. Try “Which stall is busiest?” or “Revenue in W08?”." },
      ] as { role: "user" | "assistant"; text: string }[]);
    }
    const history = api.session.get<{ role: "user" | "assistant"; text: string }[]>("chat_history", []);
    for (const msg of history) {
      api.chatMessage(msg.role, msg.text, "main");
    }
    const text = api.chatInput("chat_box", "Ask about the stalls…", "main");
    if (text !== "") {
      const reply = hawkerAssistant(text);
      history.push({ role: "user", text });
      history.push({ role: "assistant", text: reply });
      api.session.set("chat_history", history);
      // Elements drawn BEFORE the input handling already rendered; draw the
      // new turns now so the reply appears on this run (the standard
      // Streamlit chat pattern).
      api.chatMessage("user", text, "main");
      api.chatMessage("assistant", reply, "main");
    }
    api.markdown(
      "Guardrails to copy in a real deployment: cap input length, never hardcode API keys (use st.secrets), and tell users when an answer is model-generated.",
      "main",
    );
  },
};

export const SAMPLE_APPS: AppDef[] = [
  helloApp,
  sessionStateApp,
  cachingApp,
  layoutApp,
  chartsApp,
  chatApp,
];

export function findSample(id: string): AppDef | undefined {
  return SAMPLE_APPS.find((a) => a.id === id);
}
