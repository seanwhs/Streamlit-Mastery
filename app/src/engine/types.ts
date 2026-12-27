/**
 * Core type vocabulary for the Streamlit Playground engine.
 * The playground mirrors Streamlit's public execution semantics in a
 * small, fully typed model so learners can watch reruns, session state
 * and caches behave without a Python server. MIT licensed.
 */

export type WidgetKind =
  | "slider"
  | "selectbox"
  | "text_input"
  | "button"
  | "checkbox"
  | "multiselect"
  | "radio"
  | "chat_input";

/** Layout areas the renderer understands, mirroring sidebar + columns. */
export type Area = "sidebar" | "main" | "col-a" | "col-b";

export interface WidgetSpec {
  kind: WidgetKind;
  key: string;
  label: string;
  area: Area;
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  help?: string;
  defaultValue: string | number | boolean | string[];
}

export interface ChartPoint {
  label: string;
  value: number;
}

export type Element =
  | { kind: "header"; text: string; area: Area }
  | { kind: "subheader"; text: string; area: Area }
  | { kind: "markdown"; text: string; area: Area }
  | { kind: "caption"; text: string; area: Area }
  | {
      kind: "metric";
      label: string;
      value: string;
      delta?: string;
      deltaDir?: "up" | "down";
      area: Area;
    }
  | {
      kind: "chart";
      chartType: "bar" | "line";
      title: string;
      data: ChartPoint[];
      area: Area;
    }
  | {
      kind: "dataframe";
      title: string;
      columns: string[];
      rows: (string | number)[][];
      area: Area;
    }
  | {
      kind: "alert";
      level: "info" | "success" | "warning" | "error";
      text: string;
      area: Area;
    }
  | { kind: "json"; title: string; value: unknown; area: Area }
  | { kind: "divider"; area: Area }
  | { kind: "chat"; role: "user" | "assistant"; text: string; area: Area }
  | { kind: "chat-input"; key: string; placeholder: string; area: Area };

export type WidgetValue = string | number | boolean | string[];

export interface RunResult {
  runId: number;
  changedKey: string | null;
  elements: Element[];
}

/** Minimal session-state surface the app script sees (mirrors st.session_state). */
export interface SessionLike {
  get<T = unknown>(key: string, fallback?: T): T;
  set(key: string, value: unknown): void;
  has(key: string): boolean;
  delete(key: string): void;
  clear(): void;
  keys(): string[];
}

export interface CacheStats {
  hits: number;
  misses: number;
  entries: number;
}

/**
 * The st.*-style surface handed to a sample app's run function.
 * Element methods append display elements; widget methods register a
 * widget and return its current value for this run.
 */
export interface StreamlitApi {
  title(text: string, area?: Area): void;
  header(text: string, area?: Area): void;
  subheader(text: string, area?: Area): void;
  markdown(text: string, area?: Area): void;
  caption(text: string, area?: Area): void;
  divider(area?: Area): void;
  metric(label: string, value: string, delta?: string, area?: Area): void;
  barChart(title: string, data: ChartPoint[], area?: Area): void;
  lineChart(title: string, data: ChartPoint[], area?: Area): void;
  dataframe(
    title: string,
    columns: string[],
    rows: (string | number)[][],
    area?: Area,
  ): void;
  alert(
    level: "info" | "success" | "warning" | "error",
    text: string,
    area?: Area,
  ): void;
  json(title: string, value: unknown, area?: Area): void;
  chatMessage(role: "user" | "assistant", text: string, area?: Area): void;
  chatInput(key: string, placeholder?: string, area?: Area): string;
  slider(
    key: string,
    label: string,
    min: number,
    max: number,
    value: number,
    area?: Area,
  ): number;
  selectbox(
    key: string,
    label: string,
    options: string[],
    index: number,
    area?: Area,
  ): string;
  textInput(
    key: string,
    label: string,
    value: string,
    area?: Area,
  ): string;
  button(key: string, label: string, area?: Area): boolean;
  checkbox(key: string, label: string, checked: boolean, area?: Area): boolean;
  multiselect(
    key: string,
    label: string,
    options: string[],
    defaults: string[],
    area?: Area,
  ): string[];
  radio(
    key: string,
    label: string,
    options: string[],
    index: number,
    area?: Area,
  ): string;
  /** st.cache_data equivalent: stores a copy, keyed by the given key string. */
  cacheData<T>(key: string, compute: () => T, ttlMs?: number): T;
  /** st.cache_resource equivalent: stores the object itself, shared. */
  cacheResource<T>(key: string, compute: () => T, ttlMs?: number): T;
  readonly session: SessionLike;
  runNumber(): number;
  cacheInfo(): { data: CacheStats; resource: CacheStats };
}

export interface AppDef {
  id: string;
  name: string;
  blurb: string;
  tutorialPart: string;
  run: (api: StreamlitApi) => void;
}
