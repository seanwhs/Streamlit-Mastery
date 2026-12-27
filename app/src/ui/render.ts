/**
 * DOM renderer for the playground. Rebuilds the whole frame on every
 * rerun — exactly how Streamlit redraws the page from one script run.
 * Pure DOM APIs, no framework. MIT licensed.
 */
import type { Area, Element as Elm, RunResult, WidgetSpec } from "../engine/types";

export interface RuntimeLike {
  /** Result of the most recent run — the renderer redraws exactly this. */
  lastRun: RunResult | null;
  rerun(changedKey?: string | null): RunResult;
  setValue(key: string, value: string | number | boolean | string[]): RunResult;
  clickButton(key: string): RunResult;
  reset(): RunResult;
  cacheStats(): {
    data: { hits: number; misses: number; entries: number };
    resource: { hits: number; misses: number; entries: number };
  };
  widgetSpecs(): WidgetSpec[];
  getValue(key: string): string | number | boolean | string[] | undefined;
  runCount: number;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function fmt(n: number): string {
  return n.toLocaleString("en-SG", { maximumFractionDigits: 1 });
}

function svgChart(
  chartType: "bar" | "line",
  data: { label: string; value: number }[],
): SVGSVGElement {
  const W = 420;
  const H = 170;
  const pad = 34;
  const max = Math.max(...data.map((d) => d.value), 1);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("class", "pg-chart");
  svg.setAttribute("role", "img");
  const inner = data.length > 0 ? (W - pad * 2) / data.length : 0;
  const y0 = H - 26;
  const axis = document.createElementNS("http://www.w3.org/2000/svg", "line");
  axis.setAttribute("x1", String(pad - 6));
  axis.setAttribute("y1", String(y0));
  axis.setAttribute("x2", String(W - pad + 6));
  axis.setAttribute("y2", String(y0));
  axis.setAttribute("stroke", "#c7d3de");
  svg.appendChild(axis);
  data.forEach((d, i) => {
    const x = pad + i * inner;
    const h = (d.value / max) * (y0 - 18) || 0;
    const cx = x + Math.min(inner / 2, 14);
    if (chartType === "bar") {
      const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      r.setAttribute("x", String(cx - Math.max(3, Math.min(inner * 0.36, 14))));
      r.setAttribute("y", String(y0 - h));
      r.setAttribute("width", String(Math.max(6, Math.min(inner * 0.72, 28))));
      r.setAttribute("height", String(Math.max(1, h)));
      r.setAttribute("rx", "3");
      r.setAttribute("fill", "#2c6e8a");
      r.setAttribute("opacity", "0.85");
      svg.appendChild(r);
    } else if (i > 0) {
      const prev = data[i - 1];
      const px = pad + (i - 1) * inner + Math.min(inner / 2, 14);
      const ph = (prev.value / max) * (y0 - 18) || 0;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", String(px));
      line.setAttribute("y1", String(y0 - ph));
      line.setAttribute("x2", String(cx));
      line.setAttribute("y2", String(y0 - h));
      line.setAttribute("stroke", "#4a8b6f");
      line.setAttribute("stroke-width", "2.4");
      svg.appendChild(line);
      const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      dot.setAttribute("cx", String(cx));
      dot.setAttribute("cy", String(y0 - h));
      dot.setAttribute("r", "3");
      dot.setAttribute("fill", "#4a8b6f");
      svg.appendChild(dot);
    }
    if (data.length <= 12 && i % 2 === 0) {
      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("x", String(cx));
      t.setAttribute("y", String(y0 + 12));
      t.setAttribute("font-size", "8.5");
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("fill", "#5b6b7d");
      t.textContent = d.label;
      svg.appendChild(t);
    }
  });
  const ymax = document.createElementNS("http://www.w3.org/2000/svg", "text");
  ymax.setAttribute("x", String(pad - 8));
  ymax.setAttribute("y", "16");
  ymax.setAttribute("font-size", "8.5");
  ymax.setAttribute("text-anchor", "end");
  ymax.setAttribute("fill", "#5b6b7d");
  ymax.textContent = fmt(max);
  svg.appendChild(ymax);
  return svg;
}

function widgetControl(
  spec: WidgetSpec,
  value: string | number | boolean | string[],
  runtime: RuntimeLike,
  rerender: () => void,
): HTMLElement {
  const wrap = el("div", "pg-widget");
  switch (spec.kind) {
    case "slider": {
      const label = el("label", undefined, `${spec.label}: `);
      label.appendChild(el("span", "pg-widget-value", fmt(Number(value))));
      const input = document.createElement("input");
      input.type = "range";
      input.min = String(spec.min ?? 0);
      input.max = String(spec.max ?? 100);
      input.step = String(spec.step ?? 1);
      input.value = String(value);
      input.setAttribute("aria-label", spec.label);
      input.addEventListener("input", () => {
        (label.querySelector(".pg-widget-value") as HTMLElement).textContent = fmt(
          Number(input.value),
        );
      });
      input.addEventListener("change", () => {
        runtime.setValue(spec.key, Number(input.value));
        rerender();
      });
      wrap.appendChild(label);
      wrap.appendChild(input);
      break;
    }
    case "selectbox":
    case "radio": {
      wrap.appendChild(el("label", undefined, spec.label));
      const select = document.createElement("select");
      select.setAttribute("aria-label", spec.label);
      for (const opt of spec.options ?? []) {
        const o = document.createElement("option");
        o.value = opt;
        o.textContent = opt;
        o.selected = opt === value;
        select.appendChild(o);
      }
      select.addEventListener("change", () => {
        runtime.setValue(spec.key, select.value);
        rerender();
      });
      wrap.appendChild(select);
      break;
    }
    case "text_input": {
      wrap.appendChild(el("label", undefined, spec.label));
      const input = document.createElement("input");
      input.type = "text";
      input.value = String(value);
      input.setAttribute("aria-label", spec.label);
      input.addEventListener("change", () => {
        runtime.setValue(spec.key, input.value);
        rerender();
      });
      wrap.appendChild(input);
      break;
    }
    case "checkbox": {
      const row = el("label", "pg-check-row");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = value === true;
      input.addEventListener("change", () => {
        runtime.setValue(spec.key, input.checked);
        rerender();
      });
      row.appendChild(input);
      row.appendChild(document.createTextNode(spec.label));
      wrap.appendChild(row);
      break;
    }
    case "multiselect": {
      wrap.appendChild(el("label", undefined, spec.label));
      for (const opt of spec.options ?? []) {
        const row = el("label", "pg-check-row");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = Array.isArray(value) && value.includes(opt);
        input.addEventListener("change", () => {
          const current = Array.isArray(runtime.getValue(spec.key))
            ? [...(runtime.getValue(spec.key) as string[])]
            : [];
          if (input.checked) current.push(opt);
          else {
            const idx = current.indexOf(opt);
            if (idx >= 0) current.splice(idx, 1);
          }
          runtime.setValue(spec.key, current);
          rerender();
        });
        row.appendChild(input);
        row.appendChild(document.createTextNode(opt));
        wrap.appendChild(row);
      }
      break;
    }
    case "button": {
      const btn = el("button", "pg-button", spec.label);
      btn.addEventListener("click", () => {
        runtime.clickButton(spec.key);
        rerender();
      });
      wrap.appendChild(btn);
      break;
    }
    case "chat_input": {
      const form = el("div", "pg-chatform");
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = spec.placeholder ?? "Type a message…";
      input.setAttribute("aria-label", "Chat input");
      const send = el("button", "pg-button", "Send");
      const submit = (): void => {
        if (input.value.trim() !== "") {
          runtime.setValue(spec.key, input.value);
          rerender();
        }
      };
      send.addEventListener("click", submit);
      input.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") submit();
      });
      form.appendChild(input);
      form.appendChild(send);
      wrap.appendChild(form);
      break;
    }
  }
  return wrap;
}

function elementNode(elm: Elm): HTMLElement {
  switch (elm.kind) {
    case "header": {
      const card = el("div", "pg-card");
      card.appendChild(el("h2", undefined, elm.text));
      return card;
    }
    case "subheader": {
      const h = el("h3", undefined, elm.text);
      h.style.margin = "10px 0 2px";
      return h;
    }
    case "markdown": {
      const card = el("div", "pg-card");
      const p = el("p");
      const parts = elm.text.split("**");
      parts.forEach((part, i) => {
        if (i % 2 === 1) p.appendChild(el("b", undefined, part));
        else p.appendChild(document.createTextNode(part));
      });
      card.appendChild(p);
      return card;
    }
    case "caption":
      return el("p", "pg-caption", elm.text);
    case "metric": {
      const row = el("div", "pg-metric-row");
      const card = el("div", "pg-metric");
      card.appendChild(el("div", "pg-metric-label", elm.label));
      card.appendChild(el("div", "pg-metric-value", elm.value));
      if (elm.delta) {
        card.appendChild(
          el(
            "div",
            elm.deltaDir === "down" ? "pg-delta-down" : "pg-delta-up",
            `${elm.deltaDir === "down" ? "▼" : "▲"} ${elm.delta}`,
          ),
        );
      }
      row.appendChild(card);
      return row;
    }
    case "chart": {
      const card = el("div", "pg-card");
      card.appendChild(el("div", "pg-chart-title", elm.title));
      card.appendChild(svgChart(elm.chartType, elm.data));
      return card;
    }
    case "dataframe": {
      const card = el("div", "pg-card");
      card.appendChild(el("div", "pg-chart-title", elm.title));
      const table = el("table", "pg-table");
      const thead = document.createElement("thead");
      const hr = document.createElement("tr");
      for (const c of elm.columns) {
        const th = document.createElement("th");
        th.textContent = c;
        hr.appendChild(th);
      }
      thead.appendChild(hr);
      table.appendChild(thead);
      const tbody = document.createElement("tbody");
      for (const row of elm.rows.slice(0, 14)) {
        const tr = document.createElement("tr");
        for (const cell of row) {
          const td = document.createElement("td");
          td.textContent = String(cell);
          if (typeof cell === "number") td.className = "num";
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
      table.appendChild(tbody);
      card.appendChild(table);
      return card;
    }
    case "alert":
      return el("div", `pg-alert pg-alert-${elm.level}`, elm.text);
    case "json": {
      const pre = el("pre", "pg-json");
      pre.appendChild(el("div", "pg-json-title", elm.title));
      pre.appendChild(document.createTextNode(JSON.stringify(elm.value, null, 2)));
      return pre;
    }
    case "divider":
      return el("hr", "pg-divider");
    case "chat": {
      const holder = el("div", "pg-chat");
      const row = el("div", `pg-chat-msg pg-chat-${elm.role}`);
      row.appendChild(
        el("div", "pg-chat-role", elm.role === "user" ? "you" : "assistant"),
      );
      row.appendChild(el("div", undefined, elm.text));
      holder.appendChild(row);
      return holder;
    }
    case "chat-input":
      return el("div");
  }
}

const AREA_ORDER: Area[] = ["sidebar", "main", "col-a", "col-b"];

function groupByArea(elements: Elm[]): Map<Area, Elm[]> {
  const groups = new Map<Area, Elm[]>();
  for (const area of AREA_ORDER) groups.set(area, []);
  for (const elm of elements) {
    groups.get(elm.area)?.push(elm);
  }
  return groups;
}

export function renderRun(
  root: HTMLElement,
  runtime: RuntimeLike,
  run: RunResult,
  rerender: () => void,
): void {
  root.textContent = "";
  const status = el("div", "pg-status");
  const addStat = (label: string, value: string): void => {
    const span = el("span", undefined, `${label} `);
    span.appendChild(el("b", undefined, value));
    status.appendChild(span);
  };
  const cache = runtime.cacheStats();
  addStat("Run", `#${run.runId}`);
  addStat("changed:", run.changedKey ?? "initial run");
  addStat(
    "cache_data",
    `${cache.data.hits} hits / ${cache.data.misses} misses`,
  );
  addStat(
    "cache_resource",
    `${cache.resource.hits} hits / ${cache.resource.misses} misses`,
  );
  root.appendChild(status);

  const frame = el("div", "pg-frame");
  const groups = groupByArea(run.elements);

  const sidebar = el("aside", "pg-sidebar");
  sidebar.appendChild(el("div", "pg-area-label", "st.sidebar"));
  frame.appendChild(sidebar);

  const main = el("div", "pg-main");
  frame.appendChild(main);
  root.appendChild(frame);

  let colAHost: HTMLElement | null = null;
  let colBHost: HTMLElement | null = null;

  for (const elm of groups.get("sidebar") ?? []) {
    sidebar.appendChild(elementNode(elm));
  }
  for (const elm of groups.get("main") ?? []) {
    main.appendChild(elementNode(elm));
  }
  const colA = groups.get("col-a") ?? [];
  const colB = groups.get("col-b") ?? [];
  if (colA.length > 0 || colB.length > 0) {
    const cols = el("div", "pg-cols");
    const a = el("div", "pg-col");
    a.appendChild(el("div", "pg-col-label", "st.columns — column 1"));
    for (const elm of colA) a.appendChild(elementNode(elm));
    const b = el("div", "pg-col");
    b.appendChild(el("div", "pg-col-label", "st.columns — column 2"));
    for (const elm of colB) b.appendChild(elementNode(elm));
    cols.appendChild(a);
    cols.appendChild(b);
    main.appendChild(cols);
    colAHost = a;
    colBHost = b;
  }

  // Widgets mount into the area their spec declares.
  for (const spec of runtime.widgetSpecs()) {
    const value = runtime.getValue(spec.key) ?? spec.defaultValue;
    let host: HTMLElement;
    switch (spec.area) {
      case "sidebar":
        host = sidebar;
        break;
      case "col-a":
        host = colAHost ?? main;
        break;
      case "col-b":
        host = colBHost ?? main;
        break;
      default:
        host = main;
    }
    host.appendChild(widgetControl(spec, value, runtime, rerender));
  }
}

/** Wire a sample into a root element and render its first run. */
export function mountSample(root: HTMLElement, runtime: RuntimeLike): void {
  // One interaction = one rerun: controls mutate state, then re-render
  // from runtime.lastRun — they must never trigger a second rerun.
  const render = (): void => {
    const run = runtime.lastRun;
    if (run) renderRun(root, runtime, run, render);
  };
  if (!runtime.lastRun) {
    runtime.rerun();
  }
  render();
}
