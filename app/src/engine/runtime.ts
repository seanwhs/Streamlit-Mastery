/**
 * The rerun runtime — the heart of the playground.
 *
 * Streamlit's contract, mirrored here:
 * 1. Every user interaction triggers a FULL re-execution of the app
 *    script, top to bottom (one interaction = one rerun).
 * 2. Widget values live in session state; on each run every widget
 *    replays its stored value (defaults fill in on first appearance).
 * 3. Buttons are transient: they return true only on the run triggered
 *    by the click, then reset to false.
 * 4. Chat input returns the submitted text once, then clears.
 * 5. Nothing else survives a rerun unless stored in session state.
 * MIT licensed.
 */
import { CacheStore, memoize } from "./cache";
import { SessionState } from "./session";
import type {
  AppDef,
  Area,
  CacheStats,
  Element,
  RunResult,
  StreamlitApi,
  WidgetSpec,
  WidgetValue,
} from "./types";

export class StreamlitRuntime {
  readonly session = new SessionState();
  private readonly dataCache = new CacheStore("data");
  private readonly resourceCache = new CacheStore("resource");
  private readonly widgets = new Map<string, WidgetSpec>();
  private readonly values = new Map<string, WidgetValue>();
  /** post-run resets: key -> value it returns to (buttons -> false). */
  private readonly transientReset = new Map<string, WidgetValue>();
  private currentElements: Element[] = [];
  runCount = 0;
  /** Result of the most recent rerun — what the renderer draws. */
  lastRun: RunResult | null = null;

  constructor(private readonly appDef: AppDef) {}

  /** Re-executes the whole app script. One interaction = one call. */
  rerun(changedKey: string | null = null): RunResult {
    this.runCount += 1;
    this.currentElements = [];
    this.widgets.clear();
    const api = this.makeApi();
    this.appDef.run(api);
    for (const [key, resetValue] of this.transientReset) {
      this.values.set(key, resetValue);
    }
    this.transientReset.clear();
    const result: RunResult = {
      runId: this.runCount,
      changedKey,
      elements: this.currentElements.slice(),
    };
    this.lastRun = result;
    return result;
  }

  /** Full sandbox reset: state, caches, widget values, run counter. */
  reset(): RunResult {
    this.session.clear();
    this.dataCache.invalidateAll();
    this.resourceCache.invalidateAll();
    this.dataCache.hits = 0;
    this.dataCache.misses = 0;
    this.resourceCache.hits = 0;
    this.resourceCache.misses = 0;
    this.widgets.clear();
    this.values.clear();
    this.transientReset.clear();
    this.currentElements = [];
    this.runCount = 0;
    return this.rerun();
  }

  /** User changed a widget: store the value, then rerun. */
  setValue(key: string, value: WidgetValue): RunResult {
    this.values.set(key, value);
    return this.rerun(key);
  }

  /** Button click: transient true for the run it triggers. */
  clickButton(key: string): RunResult {
    this.values.set(key, true);
    this.transientReset.set(key, false);
    return this.rerun(key);
  }

  cacheStats(): { data: CacheStats; resource: CacheStats } {
    return {
      data: this.dataCache.stats(),
      resource: this.resourceCache.stats(),
    };
  }

  /** Widget specs registered during the most recent run, in registration order. */
  widgetSpecs(): WidgetSpec[] {
    return Array.from(this.widgets.values());
  }

  /** Current stored value for a widget key. */
  getValue(key: string): WidgetValue | undefined {
    return this.values.get(key);
  }

  private registerWidget(spec: WidgetSpec): WidgetValue {
    this.widgets.set(spec.key, spec);
    if (!this.values.has(spec.key)) {
      this.values.set(spec.key, spec.defaultValue);
    }
    return this.values.get(spec.key) as WidgetValue;
  }

  private push(element: Element): void {
    this.currentElements.push(element);
  }

  private areaOf(explicit?: Area): Area {
    return explicit ?? "main";
  }

  private makeApi(): StreamlitApi {
    const push = (el: Element) => this.push(el);
    const area = (a?: Area): Area => this.areaOf(a);
    const runtime = this;

    return {
      title: (text, a) => push({ kind: "header", text, area: area(a) }),
      header: (text, a) => push({ kind: "header", text, area: area(a) }),
      subheader: (text, a) => push({ kind: "subheader", text, area: area(a) }),
      markdown: (text, a) => push({ kind: "markdown", text, area: area(a) }),
      caption: (text, a) => push({ kind: "caption", text, area: area(a) }),
      divider: (a) => push({ kind: "divider", area: area(a) }),
      metric: (label, value, delta, a) =>
        push({
          kind: "metric",
          label,
          value,
          delta,
          deltaDir: delta?.startsWith("-") ? "down" : "up",
          area: area(a),
        }),
      barChart: (title, data, a) =>
        push({ kind: "chart", chartType: "bar", title, data, area: area(a) }),
      lineChart: (title, data, a) =>
        push({ kind: "chart", chartType: "line", title, data, area: area(a) }),
      dataframe: (title, columns, rows, a) =>
        push({ kind: "dataframe", title, columns, rows, area: area(a) }),
      alert: (level, text, a) => push({ kind: "alert", level, text, area: area(a) }),
      json: (title, value, a) => push({ kind: "json", title, value, area: area(a) }),
      chatMessage: (role, text, a) => push({ kind: "chat", role, text, area: area(a) }),
      chatInput: (key, placeholder = "Type a message…", a) =>
        runtime.registerWidget({
          kind: "chat_input",
          key,
          label: "chat",
          placeholder,
          area: area(a),
          defaultValue: "",
        }) as string,
      slider: (key, label, min, max, value, a) =>
        runtime.registerWidget({
          kind: "slider",
          key,
          label,
          min,
          max,
          step: 1,
          area: area(a),
          defaultValue: value,
        }) as number,
      selectbox: (key, label, options, index, a) =>
        runtime.registerWidget({
          kind: "selectbox",
          key,
          label,
          options,
          area: area(a),
          defaultValue: options[index],
        }) as string,
      textInput: (key, label, value, a) =>
        runtime.registerWidget({
          kind: "text_input",
          key,
          label,
          area: area(a),
          defaultValue: value,
        }) as string,
      button: (key, label, a) =>
        runtime.registerWidget({
          kind: "button",
          key,
          label,
          area: area(a),
          defaultValue: false,
        }) as boolean,
      checkbox: (key, label, checked, a) =>
        runtime.registerWidget({
          kind: "checkbox",
          key,
          label,
          area: area(a),
          defaultValue: checked,
        }) as boolean,
      multiselect: (key, label, options, defaults, a) =>
        runtime.registerWidget({
          kind: "multiselect",
          key,
          label,
          options,
          area: area(a),
          defaultValue: defaults,
        }) as string[],
      radio: (key, label, options, index, a) =>
        runtime.registerWidget({
          kind: "radio",
          key,
          label,
          options,
          area: area(a),
          defaultValue: options[index],
        }) as string,
      cacheData: <T>(key: string, compute: () => T, ttlMs?: number): T =>
        memoize(runtime.dataCache, key, compute, { ttlMs, copy: true }),
      cacheResource: <T>(key: string, compute: () => T, ttlMs?: number): T =>
        memoize(runtime.resourceCache, key, compute, { ttlMs, copy: false }),
      session: runtime.session,
      runNumber: () => runtime.runCount,
      cacheInfo: () => runtime.cacheStats(),
    };
  }
}
