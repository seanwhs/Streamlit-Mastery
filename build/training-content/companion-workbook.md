# Companion Workbook — Streamlit Mastery

Welcome to the Companion Workbook for *Streamlit Mastery: From First Script to Production Data App*. The main book teaches the ideas; this workbook makes your hands do the learning. Inside are ten guided labs (W1–W10) building one continuous project — a revenue dashboard for **Maxwell Food Centre**, a Singapore hawker centre with five stalls — plus two debugging challenges, an architecture worksheet, and a certification quiz, each keyed in Part V.

All figures come from `hawker_sales.csv`, the book's **illustrative sample data**: twelve weeks of synthetic revenue, covers, and queue times for the five Maxwell stalls (Tian Tian Chicken Rice, Ah Hock Fried Kway Teow, Uncle Lim's Bak Kut Teh, Katong Laksa Corner, Mama Veggie Delight). The stalls are real hawker legends; the numbers are invented for practice, and every checkpoint figure is what the sample produces. All code targets Python 3.12 and Streamlit 1.4x.

## How to Use This Workbook

Work in order the first time: the labs extend each other's files, so Lab W5 assumes the caching habits built in Lab W4. Each lab follows one shape — objectives, prerequisites, time box, setup, numbered tasks with **Checkpoints**, a stretch goal, a rubric, and a "what you learned" summary. A *checkpoint* is a deterministic, observable fact: a number, a message, a countable row. If it says "S$461,411" and your app differs, stop and diagnose.

Attempt each task before opening its key in Part V; for the debugging challenges, write your hypothesis on the worksheet *before* reading the key. The architecture worksheet has a model answer — compare structure and reasoning, not wording. The quiz is closed-book. Cohorts can follow the workshop timetable (W1–W5 day one, W6–W10 day two, debugging challenges closing); self-paced learners target two labs per week.

## Prerequisites and Tools

This workbook assumes basic Python — variables, functions, imports, `if` statements, lists — and a laptop with Python 3.12. No web development experience is assumed: no HTML, CSS, JavaScript, or HTTP knowledge, because Streamlit removes all of it. You need a terminal, an editor, a browser, and about 500 MB of disk; everything else installs with the `pip` commands in each lab's setup.

**A critical point: the chapter badges are NON-BLOCKING.** Each lab names a prerequisite chapter badge, and the badge line says so explicitly — attempt the lab even without the badge. The badge tells you which chapter explains the lab's ideas most directly, but every lab is self-contained: setup gives exact commands, every task shows complete code, and each checkpoint says what you should observe. Reading the chapter after the lab, with working experience in hand, is a perfectly good order.

One habit: do every lab inside one folder, for example `streamlit-workbook/`, so your files accumulate into one project that Lab W7 reorganizes. Keep it under version control if you can — every "it worked five minutes ago" mystery becomes a ten-second `git diff`.

---

# Part I — Guided Labs

Ten labs, one growing project. Each carries a non-blocking badge, a time box, and checkpoints with exact expected output from the sample data.

## Lab W1 — Your First Data App, Live

### Objectives

- Create an isolated Python environment and install Streamlit and pandas.
- Run a real data app and confirm exact figures.
- Read a traceback bottom-up and recover from a deliberate break.

### Prerequisites

Prerequisite badge: Chapter 3 (Your First Data App) — non-blocking: attempt the lab even without the badge.

### Time Box

60 minutes first time; about 25 minutes once you have built a venv.

### Setup

Create the folder, the venv, and the install; copy the book's dataset beside the app file (Streamlit resolves relative paths from the folder where you run `streamlit run`):

```bash
mkdir streamlit-workbook && cd streamlit-workbook
python3.12 -m venv .venv
source .venv/bin/activate
pip install streamlit pandas
cp /path/to/streamlit-mastery/data/hawker_sales.csv .
```

On Windows, activate with `.venv\Scripts\activate` instead.

### Tasks

**T1 — Prove the environment.** Run `python -c "import streamlit as st; print(st.__version__)"`. **Checkpoint W1.1: the command prints a version starting with 1.4 (for example `1.41.1`), no error.** `ModuleNotFoundError` means the venv is inactive.

**T2 — Write and run the app.** Save as `app.py`, then run `streamlit run app.py` (never `python app.py` — plain Python executes once and exits):

```python
import streamlit as st
import pandas as pd

st.title("Maxwell Food Centre — Weekly Sales")
sales = pd.read_csv("hawker_sales.csv")
weekly = sales.groupby("week", as_index=False)["revenue_sgd"].sum()

m1, m2, m3 = st.columns(3)
m1.metric("Total revenue", f"S${sales['revenue_sgd'].sum():,.0f}")
m2.metric("Total covers", f"{sales['covers'].sum():,}")
m3.metric("Avg queue (min)", f"{sales['avg_queue_min'].mean():.1f}")

st.header("Weekly revenue trend")
st.line_chart(weekly, x="week", y="revenue_sgd")
```

**Checkpoint W1.2: the browser shows Total revenue S$461,411, Total covers 54,514, Avg queue (min) 7.3, and a twelve-point weekly revenue line.**

**T3 — Break it on purpose.** Change the filename in `pd.read_csv` to `"hawker_sales_missing.csv"` and save; read the red box last line first, up to the first `app.py` frame; restore the name. **Checkpoint W1.3: the box ends with `FileNotFoundError`; after restoring, the page heals without a restart.**

**T4 — Add a stall filter.** Insert between the read and the metrics, pointing metrics and chart at `one_stall`:

```python
stall = st.selectbox("Choose a stall", sorted(sales["stall"].unique()))
one_stall = sales[sales["stall"] == stall].sort_values("week")
m1.metric("Latest week revenue", f"S${one_stall['revenue_sgd'].iloc[-1]:,.2f}")
```

**Checkpoint W1.4: selecting "Katong Laksa Corner" shows Latest week revenue S$7,794.84 and that stall's twelve-point line.**

**T5 — Feel the dev loop.** Change the label `"Latest week revenue"` to `"Revenue, latest week"` and save. **Checkpoint W1.5: the page updates within about two seconds; *Always rerun* makes later saves refresh automatically.**

**T6 — Survive a restart.** Close the terminal, open a new one, run only `source .venv/bin/activate` and `streamlit run app.py`. **Checkpoint W1.6: the app loads with the same figures as W1.2 — a fresh terminal needs only activation.**

### Stretch Goal

Add `st.metric("Latest week", one_stall["week"].iloc[-1])` and a second dropdown on the `hawker_centre` column — it always shows one option, *Maxwell Food Centre*.

### Rubric

| Criterion | Developing | Proficient | Exemplary |
|---|---|---|---|
| Environment | Runs globally | venv reused | Explains venv isolation |
| App correctness | Figures differ | W1.2 exact | Maps figures to lines |
| Traceback reading | Box dismissed | Bottom-up read | Explains last-line-first |
| Dev loop | Server restarted | Auto-rerun on save | Rhythm is automatic |
### What You Learned

You turned a plain script into a live app with one launcher command and verified its numbers against exact expected values. You practiced the bottom-up traceback read on a deliberate break, and a fresh terminal needs only venv activation.


> **Coach's Tip — Read the checkpoint numbers as data, not decoration.** When your screen and a checkpoint disagree, you have a reproducible bug worth ten minutes of study — a wrong filter, a stale file, a typo in a column name.

## Lab W2 — Tracing the Rerun

### Objectives

- Instrument an app with a rerun counter so the execution model becomes visible.
- Distinguish what survives a rerun from what does not.
- Trigger and observe `st.rerun()` as a session-scoped event.

### Prerequisites

Prerequisite badge: Chapter 2 (The Rerun Execution Model) — non-blocking: attempt the lab even without the badge.

### Time Box

45 minutes.

### Setup

With the venv active, confirm the dataset is present; this lab builds a new file, leaving `app.py` untouched:

```bash
ls hawker_sales.csv
```

### Tasks

**T1 — Build the queue watcher.** Create `queue_watcher.py` with this content and run `streamlit run queue_watcher.py`:

```python
import streamlit as st
import pandas as pd

@st.cache_data(ttl=3600)
def load_sales():
    return pd.read_csv("hawker_sales.csv")

st.title("Maxwell Queue Watcher")
runs = st.session_state.setdefault("runs", 0) + 1
st.sidebar.caption(f"Reruns this session: {runs}")

sales = load_sales()
stall = st.selectbox("Stall", sorted(sales["stall"].unique()))
rows = sales[sales["stall"] == stall].sort_values("week")

st.metric("Latest avg queue (min)", f"{rows.iloc[-1]['avg_queue_min']:.1f}")
st.metric("Latest week", rows.iloc[-1]["week"])
st.line_chart(rows, x="week", y="avg_queue_min")  # illustrative sample data
```

**Checkpoint W2.1: the sidebar reads exactly "Reruns this session: 1" on first load.** The counter accumulates because `st.session_state` — Streamlit's per-browser-tab memory — survives reruns.

**T2 — Interact and count.** Change the stall dropdown three times. **Checkpoint W2.2: the caption reads 4 after the third change** — one rerun for the load, one per interaction.

**T3 — Watch globals lie.** Replace the counter with a module-level assignment:

```python
runs = 1
st.sidebar.caption(f"Reruns this session: {runs}")
```

Save and interact three times. **Checkpoint W2.3: the caption stays at 1 forever**, because the assignment re-creates the variable every rerun. Restore the `setdefault` version.

**T4 — Open a second tab.** Open the same URL in a second tab. **Checkpoint W2.4: the new tab starts its own counter at 1, and interacting in one tab never moves the other's caption** — each tab is its own session.

**T5 — Watch the console.** Add `print("RERUN: full script executed")` under `st.title`, save, and interact three times while watching the terminal. **Checkpoint W2.5: the terminal prints one RERUN line per interaction, matching the sidebar counter.** Remove the print after.

**T6 — Force a rerun.** Add above the metrics:

```python
if st.sidebar.button("Refresh"):
    st.rerun()
```

Save and click *Refresh* several times. **Checkpoint W2.6: each click advances the counter by exactly 1 without changing the data**, and the second tab keeps its own count — `st.rerun()` restarts the current session only.

### Stretch Goal

Add a `st.sidebar.checkbox("Slow mode")` wrapping the read in `time.sleep(2)`, and observe that the cache absorbs even slow mode after the first load.

### Rubric

| Criterion | Developing | Proficient | Exemplary |
|---|---|---|---|
| Instrumentation | Wrong values | W2.1 and W2.2 observed | Predicts each count |
| Persistence model | Surprised at T3 | Explains locals die | States the three tiers |
| Rerun triggering | Cannot count reruns | Triggers and counts | Uses `st.rerun()` knowingly |
| Multi-session | Believes tabs share state | Observes independence | Explains per-session design |
### What You Learned

You made the execution model visible: one rerun per interaction, counted in the sidebar and printed in the console. You proved that module-level variables are reborn per rerun while session state persists per tab.


> **Pitfall Trap — The counter that lies to you.** If your caption never moves (T3) or resets unexpectedly, the bug is in where the value lives, not in the widgets. Only `st.session_state.setdefault("runs", 0) + 1` accumulates; when any remembered value misbehaves, ask: *where does it live between reruns?*

## Lab W3 — Widgets, State, and the Reset Button

### Objectives

- Reproduce the "stuck counter" bug and fix it with state and a callback.
- Build a keyed filter panel with a reliable Reset button.
- Trigger the `StreamlitAPIException` guard.

### Prerequisites

Prerequisite badge: Chapter 4 (Widgets, Session State, and Callbacks) — non-blocking: attempt the lab even without the badge. A *callback* is a function Streamlit runs at the start of the widget's rerun — before rendering.

### Time Box

60 minutes.

### Setup

With the venv active, create `state_lab.py` in three passes (T1, T2, T3):

```bash
ls hawker_sales.csv
```

### Tasks

**T1 — Build the wrong counter.** Create `state_lab.py` with this content and run it with `streamlit run`:

```python
import streamlit as st

count = 0  # re-created on EVERY rerun
if st.button("Add one"):
    count = count + 1  # only survives this rerun
st.write(f"Count: {count}")
```

Click *Add one* five times. **Checkpoint W3.1: the display reads "Count: 1" after the first click and stays at "Count: 1" through every further click.** On the click rerun the local starts at 0 and the button returns `True`; on the next rerun the assignment rebuilds `count` from zero first.

**T2 — Fix it with state and a callback.** Replace the file with:

```python
import streamlit as st

if "count" not in st.session_state:
    st.session_state["count"] = 0  # init once per session


def add_one():
    st.session_state["count"] += 1


st.button("Add one", on_click=add_one)
st.write(f"Count: {st.session_state['count']}")
```

Save and click five times. **Checkpoint W3.2: the display counts 1, 2, 3, 4, 5, and the value persists through other interactions.**

**T3 — Build the filter panel with a working reset.** Append below the counter:

```python
import pandas as pd

@st.cache_data(ttl=3600)
def load_sales():
    return pd.read_csv("hawker_sales.csv")

ALL_STALLS = sorted(load_sales()["stall"].unique())


def reset_filters():
    st.session_state["stall_pick"] = ALL_STALLS
    st.session_state["min_covers"] = 0


st.sidebar.button("Reset filters", on_click=reset_filters)
stalls = st.sidebar.multiselect(
    "Stalls", ALL_STALLS, default=ALL_STALLS, key="stall_pick"
)
min_covers = st.sidebar.slider("Minimum covers", 0, 1500, 0, key="min_covers")

sales = load_sales()
filtered = sales[sales["stall"].isin(stalls) & (sales["covers"] >= min_covers)]
st.metric("Rows shown", len(filtered))
st.metric("Revenue shown", f"S${filtered['revenue_sgd'].sum():,.0f}")
```

Save, set the slider to 800 and deselect two stalls, then press *Reset filters*. **Checkpoint W3.3: after the reset, all five stalls are selected again, the slider sits at 0, Rows shown reads 60, and Revenue shown reads S$461,411.** The callback writes both widget keys *before* the widgets are instantiated — the only reliable window.

**T4 — Test identity: reword a label.** Change the slider label to `"Minimum covers per week"` and save. **Checkpoint W3.4: without a key the slider resets to 0** (a new label means a new identity); with `key="min_covers"` the value survives. Restore the label.

**T5 — Meet the exception on purpose.** Add at the very bottom and save:

```python
st.session_state["min_covers"] = 500
```

**Checkpoint W3.5: the page stops with a red `StreamlitAPIException` stating that the widget's state cannot be modified after instantiation.** Delete the line — the two legal windows are *before* the widget call and *inside a callback*.

**T6 — Probe commit semantics.** Add:

```python
name = st.text_input("Stall name for a new stall", key="new_stall")
st.caption(f"Reruns this session: {st.session_state.setdefault('runs', 0) + 1}")
```

Type slowly without pressing Enter, then press Enter. **Checkpoint W3.6: the counter does not move while you type; it advances by exactly 1 on Enter or blur** — `text_input` commits on Enter/blur.

### Stretch Goal

Add a "Flag queue risk" button whose callback sets `st.session_state["risk_flag"] = True`, render a `st.warning` when set, and clear it in `reset_filters`.

### Rubric

| Criterion | Developing | Proficient | Exemplary |
|---|---|---|---|
| Counter fix | Loses value | W3.2 observed | Explains callback ordering |
| Filter panel | Stale reset | W3.3 observed exactly | Explains write-before-instantiation |
| Exception literacy | Ignored | W3.5 reproduced | States both legal windows |
| Commit semantics | Believes per-keystroke | W3.6 observed | Names two more commit widgets |
### What You Learned

You reproduced the stuck counter and fixed it with guarded initialization plus an `on_click` callback. You built a filter panel whose reset works because callbacks write widget keys before instantiation, and met `StreamlitAPIException` on purpose.


> **Coach's Tip — Initialize every key at the top of the script.** The first thing a script does with any state key should be create it (`if "count" not in st.session_state: ...`). Guarded initialization makes every rerun start from a known value and kills a class of KeyError bugs.

> **Pitfall Trap — Reset buttons that "sometimes" work.** A reset that assigns the key in the body *after* the slider raises an exception; one that assigns it *before* the slider gets overwritten by the widget itself. Only a callback runs before the widget line — the assignment belongs in `on_click`.
## Lab W4 — Caching the Pantry

### Objectives

- Measure what an uncached rerun costs, then cache it with a TTL.
- Cache a per-argument summary that computes once per stall.
- Demonstrate the mutation trap and fix it with `.copy()`.

### Prerequisites

Prerequisite badge: Chapter 5 (Caching: st.cache_data and st.cache_resource) — non-blocking: attempt the lab even without the badge; both decorators appear in Task T1, and *memoization* (remembering a result keyed by its arguments) is defined there.

### Time Box

50 minutes.

### Setup

From `streamlit-workbook/` with the venv active, create `cache_lab.py` (built up across tasks):

```bash
ls hawker_sales.csv
```

### Tasks

**T1 — Feel the slow load, then cache it.** Create `cache_lab.py` with this content and run it with `streamlit run`:

```python
import time
import streamlit as st
import pandas as pd

def load_sales():
    time.sleep(2)  # stand-in for a slow database query
    return pd.read_csv("hawker_sales.csv")

st.title("Stall Snapshot")
sales = load_sales()
stall = st.selectbox("Stall", sorted(sales["stall"].unique()))
rows = sales[sales["stall"] == stall]

st.metric("12-week revenue", f"S${rows['revenue_sgd'].sum():,.0f}")  # illustrative sample data
```

Change stalls twice and feel the two-second hesitation *every* time. Then add `@st.cache_data(ttl=3600, show_spinner="Loading hawker sales…")` above `def load_sales():` and save. **Checkpoint W4.1: the first load shows the custom spinner for about two seconds, and every later interaction is instant.** A *TTL* of 3600 expires the entry after one hour.

**T2 — Cache a per-stall summary by its arguments.** Add the summary function and replace the metric with a three-metric row:

```python
@st.cache_data(ttl=3600)
def stall_summary(sales, stall):
    rows = sales[sales["stall"] == stall]
    return {"revenue": float(rows["revenue_sgd"].sum()),
            "covers": int(rows["covers"].sum()),
            "avg_queue": float(rows["avg_queue_min"].mean())}

s = stall_summary(sales, stall)
c1, c2, c3 = st.columns(3)
c1.metric("Revenue", f"S${s['revenue']:,.0f}")
c2.metric("Covers", f"{s['covers']:,}")
c3.metric("Avg queue (min)", f"{s['avg_queue']:.1f}")
```

Visit all five stalls once each, then revisit them in a different order. **Checkpoint W4.2: first visits compute; every revisit renders instantly, because `stall_summary` stores one entry per distinct stall argument.** Five stalls means five entries.

**T3 — Trip the mutation trap.** Add this dangerous block:

```python
@st.cache_resource
def load_shared_frame():
    return pd.read_csv("hawker_sales.csv")

shared = load_shared_frame()
shared.drop(columns=["hawker_centre"], inplace=True)  # BUG: mutates the shared object
st.caption(f"Columns now: {', '.join(shared.columns)}")
```

Save, click any widget, then refresh the page (F5) for a fresh session. **Checkpoint W4.3: after the refresh the column is still missing — the in-place edit survived a brand-new session, because `cache_resource` hands every session the same object.** Fix it:

```python
shared = load_shared_frame()
private = shared.copy()  # private working copy
private.drop(columns=["hawker_centre"], inplace=True)  # safe
st.caption(f"Columns now: {', '.join(private.columns)}")
```

Save and refresh twice. **Checkpoint W4.3b: with the `.copy()` fix every fresh session sees all six columns.**

**T4 — Clear the cache deliberately.** Add to the sidebar:

```python
if st.sidebar.button("Clear cache"):
    st.cache_data.clear()
```

Save, note the instant rerun, then press *Clear cache*. **Checkpoint W4.4: the next access shows the two-second spinner exactly once** — `.clear()` empties the entries despite the warm TTL.

**T5 — Prove argument-level invalidation.** Rename `stall_summary` to `stall_summary_v2` (definition and call site) and save. **Checkpoint W4.5: each stall's first visit recomputes after the rename, and revisits are instant again** — the key includes the function's code.

**T6 — Keep secrets out of the cache key.** Add an underscore parameter and call it twice for the same stall with `_token="debug-1"` and `_token="debug-2"`:

```python
@st.cache_data(ttl=3600)
def stall_summary_v3(sales, stall, _token=None):
    rows = sales[sales["stall"] == stall]
    return {"revenue": float(rows["revenue_sgd"].sum()),
            "covers": int(rows["covers"].sum()),
            "avg_queue": float(rows["avg_queue_min"].mean())}
```

**Checkpoint W4.6: both calls show identical figures instantly after the first computation** — underscore parameters are excluded from the hash, so tokens do not split the cache.

### Stretch Goal

Add `max_entries=3` to `stall_summary_v3`, visit all five stalls in order, and time the revisits — the oldest entries were evicted.

### Rubric

| Criterion | Developing | Proficient | Exemplary |
|---|---|---|---|
| Loader caching | Spinner every rerun | W4.1 observed | Explains TTL expiry |
| Argument caching | Recomputes | W4.2 observed | Predicts entry counts |
| Mutation trap | Not understood | W4.3 and W4.3b observed | States copy semantics |
| Policy tools | Unobserved | W4.4 to W4.6 observed | Chooses policies for scenarios |
### What You Learned

You measured a two-second load on every rerun, then made reruns cheap with `st.cache_data`, a TTL, and a friendly spinner. You cached a summary per stall argument and proved argument-level invalidation by renaming the function, then fixed a deliberate `cache_resource` poisoning with `.copy()`.


> **Pitfall Trap — inplace=True is a cross-user side effect.** On a `cache_resource` return value the object is shared by every session, so one user's in-place cleanup rewrites the data for everyone until the process restarts. Ban in-place edits on cached objects: make a `.copy()` first.

## Lab W5 — Layout the Dashboard

### Objectives

- Move controls to the sidebar and build a metric row.
- Place two charts side by side; hide rows in an expander.
- Verify responsive behavior at phone width.

### Prerequisites

Prerequisite badge: Chapter 6 (Layout, Sidebar, and Visual Structure) — non-blocking: attempt the lab even without the badge. A *layout container* holds and arranges elements; this lab uses five: `st.sidebar`, `st.columns`, `st.container`, `st.expander`, `st.tabs`.

### Time Box

55 minutes.

### Setup

With the venv active, create `dashboard.py` (built in three tasks):

```bash
ls hawker_sales.csv
```

### Tasks

**T1 — Build the filter sidebar.** Create `dashboard.py` with this content and run `streamlit run dashboard.py`:

```python
import streamlit as st
import pandas as pd

@st.cache_data(ttl=3600)
def load_sales():
    return pd.read_csv("hawker_sales.csv")

sales = load_sales()
ALL_STALLS = sorted(sales["stall"].unique())
WEEKS = sorted(sales["week"].unique())

with st.sidebar:
    st.header("Filters")
    stalls = st.multiselect(
        "Stalls", ALL_STALLS, default=ALL_STALLS, key="stall_pick"
    )
    week_range = st.select_slider(
        "Week range", options=WEEKS, value=(WEEKS[0], WEEKS[-1]), key="week_range"
    )

filtered = sales[
    sales["stall"].isin(stalls)
    & sales["week"].between(week_range[0], week_range[1])
]

st.title("Maxwell Food Centre — Sales Dashboard")
```

**Checkpoint W5.1: both controls render in the sidebar under a "Filters" header, the main canvas shows only title and caption, and a narrow window collapses the sidebar behind a toggle** — on phones it becomes an overlay.

**T2 — Add the metric row.** Insert below `st.title`:

```python
m1, m2, m3, m4 = st.columns(4)
m1.metric("Revenue", f"S${filtered['revenue_sgd'].sum():,.0f}")
m2.metric("Covers", f"{filtered['covers'].sum():,}")
m3.metric("Avg spend / cover", f"S${filtered['revenue_sgd'].sum() / max(filtered['covers'].sum(), 1):,.2f}")
m4.metric("Avg queue (min)", f"{filtered['avg_queue_min'].mean():.1f}")
```

**Checkpoint W5.2: with default filters (all stalls, W01 through W12) the row reads Revenue S$461,411, Covers 54,514, Avg spend / cover S$8.46, Avg queue (min) 7.3.** All four derive from the single `filtered` frame.

**T3 — Add two side-by-side charts.** Insert below the metrics:

```python
weekly = filtered.groupby("week", as_index=False)["revenue_sgd"].sum()

col1, col2 = st.columns(2)
with col1:
    st.subheader("Revenue by week")
    st.line_chart(weekly, x="week", y="revenue_sgd")
with col2:
    st.subheader("Revenue by stall")
    pivot = filtered.pivot_table(
        index="week", columns="stall", values="revenue_sgd"
    )
    st.bar_chart(pivot)
```

**Checkpoint W5.3: the charts render side by side on desktop and stack vertically in order below roughly phone width**, with no horizontal scrollbar and no overlap.

**T4 — Hide the raw rows.** Add at the bottom:

```python
with st.expander("See the filtered rows"):
    st.dataframe(filtered, hide_index=True, height=240)
```

**Checkpoint W5.4: rows are hidden by default; expanded, the grid is a bounded, sortable 240-pixel pane with CSV download, always matching the current filters.**

**T5 — Test the ratios.** Change `st.columns(2)` to `st.columns([2, 1])` and save. **Checkpoint W5.5: the left chart takes about two-thirds of the width and the right about one-third** — relative proportions, not pixels. Restore the equal split.

**T6 — Check the wide-content rule.** Render the dataframe with `use_container_width=False` and shrink the window. **Checkpoint W5.6: the grid scrolls horizontally inside its own pane instead of resizing its neighbors** — deleting the argument restores the default.

### Stretch Goal

Wrap the two charts in `st.tabs(["Trend", "Comparison"])` instead of columns: both views share the filter state while occupying one screen space.

### Rubric

| Criterion | Developing | Proficient | Exemplary |
|---|---|---|---|
| Sidebar discipline | Controls on canvas | W5.1 observed | Justifies the convention |
| Metric row | Numbers drift | W5.2 exact | Explains single derivation |
| Responsive check | Never tested | W5.3 observed | Tests phone width |
| Container fluency | Columns only | W5.4 and W5.5 observed | Defends tabs versus columns |
### What You Learned

You built the stand-up dashboard — sidebar controls, a metric row, paired charts, an on-demand expander — as nested containers, not positioned boxes. You verified the headline numbers against exact totals and confirmed the responsive reflow. The single-`filtered`-frame discipline keeps every dashboard honest.


## Lab W6 — Tables, Metrics, and Charts

### Objectives

- Build a configurable league table driven by a row-selection event.
- Render one series three ways: quick path, Altair, Plotly.
- Know when each renderer earns its place.

### Prerequisites

Prerequisite badge: Chapter 7 (Showing Data) and Chapter 8 (Charts and Visualization) — non-blocking: attempt the lab even without either badge. An *encoding* binds a column to a channel; type codes: `:Q` quantitative, `:O` ordinal, `:N` nominal, `:T` temporal.

### Time Box

70 minutes.

### Setup

From `streamlit-workbook/` with the venv active, install the one extra renderer:

```bash
pip install plotly
```

### Tasks

**T1 — Build the league table.** Create `league.py` with exactly this content and run `streamlit run league.py`:

```python
import streamlit as st
import pandas as pd

@st.cache_data(ttl=3600)
def load_sales():
    return pd.read_csv("hawker_sales.csv")

sales = load_sales()
league = sales.groupby("stall").agg(
    revenue_sgd=("revenue_sgd", "sum"),
    covers=("covers", "sum"),
).reset_index()
league["avg_spend_sgd"] = (league["revenue_sgd"] / league["covers"]).round(2)
league["share_pct"] = 100 * league["revenue_sgd"] / league["revenue_sgd"].sum()

config = {
    "stall": st.column_config.TextColumn("Stall"),
    "revenue_sgd": st.column_config.NumberColumn("Revenue", format="SGD %.2f"),
    "avg_spend_sgd": st.column_config.NumberColumn("Avg spend", format="SGD %.2f"),
    "share_pct": st.column_config.ProgressColumn(
        "Revenue share", min_value=0, max_value=100, format="%.0f%%"
    ),
}

st.title("Stall League Table")
event = st.dataframe(
    league, hide_index=True, height=240, column_config=config,
    on_select="rerun", selection_mode="single-row", key="league_pick",
)
```

**Checkpoint W6.1: the grid shows Tian Tian's Revenue as "SGD 118,791.45", Avg spend "SGD 8.58", and share bars reading 26%, 23%, 19%, 18%, 15%** — formatting lives in the display layer; the data stays exact.

**T2 — Turn a row click into a detail view.** Append below the grid:

```python
picked = event.selection.rows
if picked:
    stall = league.iloc[picked[0]]["stall"]
    rows = sales[sales["stall"] == stall].sort_values("week")
    latest = rows.iloc[-1]
    prev = rows.iloc[-2] if len(rows) > 1 else latest
    st.metric(
        f"{stall} — latest week",
        f"S${latest['revenue_sgd']:,.0f}",
        delta=f"{latest['revenue_sgd'] - prev['revenue_sgd']:+,.0f} SGD",
    )
    st.line_chart(rows, x="week", y="revenue_sgd")
```

Save, sort by Revenue, and click the Tian Tian row. **Checkpoint W6.2: the header "Tian Tian Chicken Rice — latest week" appears with value S$9,051 and delta "-5,202 SGD"** (9,051.16 in W12 minus 14,253.61 in W11). The selection returns integer *positions* into the original frame, retrieved with `league.iloc[picked[0]]`.

**T3 — The quick path.** Create `charts_lab.py`:

```python
import streamlit as st
import pandas as pd

st.set_page_config(page_title="Charts Lab", layout="wide")

@st.cache_data(ttl=3600)
def load_sales():
    return pd.read_csv("hawker_sales.csv")

df = load_sales()

st.title("Charts Lab")
st.line_chart(df, x="week", y="revenue_sgd", color="stall")
```

**Checkpoint W6.3: one line of chart code draws five colored lines — one per stall — with hover tooltips already wired.**

**T4 — The hand-built Altair spec.** Append:

```python
import altair as alt

chart = (
    alt.Chart(df)
    .mark_line(point=True)
    .encode(
        x=alt.X("week:O", title="Week", sort=None),
        y=alt.Y("revenue_sgd:Q", title="Revenue (SGD)"),
        color=alt.Color("stall:N", legend=alt.Legend(title=None)),
        tooltip=["week:O", "stall:N", "revenue_sgd:Q"],
    )
    .properties(height=340)
)
st.altair_chart(chart, use_container_width=True)
```

**Checkpoint W6.4: weeks run in calendar order, each stall keeps its color, and hovering shows week, stall, and revenue** — the type codes stopped alphabetical scrambling.

**T5 — Plotly for analyst interactivity.** Append:

```python
import plotly.express as px

fig = px.line(
    df, x="week", y="revenue_sgd", color="stall", markers=True,
    hover_data={"covers": True, "avg_queue_min": ":.1f"},
    title="Weekly revenue per stall (hover for covers and queue time)",
)
st.plotly_chart(fig, use_container_width=True)
```

**Checkpoint W6.5: the Plotly panel shows its own mode bar (zoom, pan, box-select) and hover reveals covers and queue time** — richer interaction, heavier browser payload.

**T6 — Matplotlib for a static report figure.** Append:

```python
import matplotlib.pyplot as plt

pivoted = df.pivot(index="week", columns="stall", values="revenue_sgd")
fig2, ax = plt.subplots(figsize=(8, 4))
pivoted.plot(ax=ax, marker="o")
ax.set_title("Weekly revenue per stall (illustrative sample data)")
ax.legend(fontsize=8, loc="upper left", bbox_to_anchor=(1.01, 1.0))
fig2.tight_layout()
st.pyplot(fig2)
```

**Checkpoint W6.6: the final panel is a static image with no hover or zoom, legend outside right, identical on every rerun** — the figure is built fresh per rerun, never cached.

### Stretch Goal

Add a Pydeck map of three food centres using Chapter 8's coordinates (illustrative sample values for Maxwell, Chinatown Complex, and Amoy Street).

### Rubric

| Criterion | Developing | Proficient | Exemplary |
|---|---|---|---|
| Column configuration | Raw names | W6.1 exact | Separates data from display |
| Selection events | Click inert | W6.2 observed | States positions-not-data |
| Renderer choice | One library | W6.3 to W6.5 working | Assigns per scenario |
| Matplotlib hygiene | Figure reused | W6.6 correct | Builds figures fresh |
### What You Learned

You built a configured league table where formatting lives in the display layer, then turned the grid into an input whose selection event returns positions. You rendered one dataset through three renderers and felt the speed-versus-tooling trade.


> **Coach's Tip — Aggregate before you chart.** Every chart payload grows with the number of encoded points, and every rerun re-ships it to the browser. The league table charts five rows after `groupby`, not sixty raw rows.

> **Pitfall Trap — The silent full-frame send.** `st.dataframe(sales)` on a raw hundred-megabyte table re-serializes all of it on every rerun, even if users only scroll the first screen. Virtualized rendering draws fewer rows but does not shrink the transfer — aggregate or preview first.
## Lab W7 — Splitting Into Pages

### Objectives

- Refactor into an entry script plus page functions with `st.Page` and `st.navigation`.
- Share cached loaders through `utils/`.
- Prove what executes per rerun; add conditional navigation.

### Prerequisites

Prerequisite badge: Chapter 9 (Multipage Apps and Project Architecture) — non-blocking: attempt the lab even without the badge. A *multipage app* is one process showing a different interface per navigation entry: only the selected page runs per rerun, while the entry script runs every rerun and must stay cheap.

### Time Box

75 minutes.

### Setup

From the project folder with the venv active, create the layout this lab uses and move the CSV into `data/`:

```bash
mkdir -p utils data && cp hawker_sales.csv data/
```

### Tasks

**T1 — Extract the shared loader into utils.** Create `utils/data.py` with this content:

```python
import pandas as pd
import streamlit as st


@st.cache_data(ttl=3600)
def load_data() -> pd.DataFrame:
    """Illustrative sample data: 12 weeks x 5 Maxwell stalls."""
    return pd.read_csv("data/hawker_sales.csv")


def stall_totals(df: pd.DataFrame) -> pd.Series:
    return df.groupby("stall")["revenue_sgd"].sum().sort_values(ascending=False)
```

Utilities hold functions with no widgets, which keeps them importable by tests. **Checkpoint W7.1: `python -c "import sys; sys.path.insert(0,'.'); from utils.data import stall_totals; print('utils import ok')"` prints "utils import ok".**

**T2 — Write the page functions.** Create `pages_views.py` with three page functions — Home (headline metrics), Stall Explorer (per-stall table), Weekly Trends (multi-stall line chart):

```python
import streamlit as st

from utils.data import load_data, stall_totals


def home():
    st.title("Maxwell Food Centre Dashboard")
    df = load_data()
    left, mid, right = st.columns(3)
    left.metric("Stalls", df["stall"].nunique())
    mid.metric("Weeks", df["week"].nunique())
    right.metric("Top stall", stall_totals(df).index[0])


def explorer():
    st.title("Stall Explorer")
    df = load_data()
    stall = st.selectbox(
        "Stall", sorted(df["stall"].unique()), key="explorer-stall-select"
    )
    rows = df[df["stall"] == stall].sort_values("week")
    st.dataframe(rows, hide_index=True, height=240, use_container_width=True)


def trends():
    st.title("Weekly Trends")
    df = load_data()
    stalls = st.multiselect(
        "Stalls",
        sorted(df["stall"].unique()),
        default=sorted(df["stall"].unique()),
        key="trends-stall-select",
    )
    st.line_chart(
        df[df["stall"].isin(stalls)], x="week", y="revenue_sgd", color="stall"
    )
```

**Checkpoint W7.2: `python -c "from pages_views import home, explorer, trends; print('pages import ok')"` prints "pages import ok"** — page functions import cleanly because they hold no top-level widget calls; widgets execute only when a page runs.

**T3 — Wire the navigation shell.** Create `app.py` and run `streamlit run app.py` from the project root:

```python
import streamlit as st

from pages_views import home, explorer, trends

st.set_page_config(page_title="Maxwell Dashboard", layout="wide")

pg = st.navigation(
    [
        st.Page(home, title="Home", icon=":material/home:", default=True),
        st.Page(explorer, title="Stall Explorer", icon=":material/storefront:", url_path="stalls"),
        st.Page(trends, title="Weekly Trends", icon=":material/trending_up:", url_path="trends"),
    ]
)
pg.run()
```

**Checkpoint W7.3: the sidebar lists Home, Stall Explorer, and Weekly Trends; each renders only its own title and widgets; the Explorer's URL contains `stalls`** — only the selected page's body executes per rerun.

**T4 — Prove what runs per rerun.** Add directly above `pg = st.navigation(...)`:

```python
st.sidebar.caption(f"Reruns this session: {st.session_state.setdefault('entry_runs', 0) + 1}")
```

Save, click through all three pages, and interact inside each. **Checkpoint W7.4: the entry-script counter advances on every interaction on every page — page switches included** — the entry script re-executes per rerun while each page runs only when selected. Keep the probe.

**T5 — Add conditional navigation.** Add an admin page to `pages_views.py`:

```python
def admin():
    st.title("Admin — Data Upload")
    st.info("In Lab W8 the review form and CSV validation move into this page.")
```

Then, in `app.py` (import `admin` too), build the page list conditionally above `st.navigation`:

```python
show_admin = st.sidebar.toggle("Show admin page")
page_list = [
    st.Page(home, title="Home", icon=":material/home:", default=True),
    st.Page(explorer, title="Stall Explorer", icon=":material/storefront:", url_path="stalls"),
    st.Page(trends, title="Weekly Trends", icon=":material/trending_up:", url_path="trends"),
]
if show_admin:
    page_list.append(st.Page(admin, title="Admin", icon=":material/admin_panel_settings:", url_path="admin"))
pg = st.navigation(page_list)
```

**Checkpoint W7.5: toggle off shows three pages; toggle on adds Admin on the next rerun** — the list rebuilds every rerun, which the `pages/` scan cannot do.

**T6 — Prove the shared cache.** Restart the server, visit Home, then switch to Weekly Trends. **Checkpoint W7.6: Trends renders instantly on first visit — no CSV re-read — because cached functions are global across pages: one process-wide cache serves every page and session.** Temporarily adding `st.cache_data.clear()` under `st.set_page_config` makes the next load pay again.

### Stretch Goal

Add the `pages/` directory variant alongside (`pages/1_Reports.py` with a small chart), then write one sentence deciding which convention you would standardize on for a deployed app.

### Rubric

| Criterion | Developing | Proficient | Exemplary |
|---|---|---|---|
| Refactor structure | Loaders duplicated | W7.1 and W7.2 pass | No helpers in entry |
| Navigation correctness | All pages rerun | W7.3 observed | Explains entry contract |
| Conditional nav | Admin always shows | W7.5 observed | Justifies gated pages |
| Cache awareness | Believes reloads | W7.6 observed | Predicts page-switch cost |
### What You Learned

You split one file into an entry shell, three page functions, and a shared `utils/` module, then proved what executes per rerun: the entry script always, the selected page only. You added conditional navigation and confirmed caches are global across pages, so data loads once per process.


> **Coach's Tip — Prefix state keys with the page that owns them.** Session state is global across pages, so two pages writing the same key fight in ways that look like random resets. Names like `explorer-stall-select` make collisions visible in code review instead of in production.

## Lab W8 — Forms and Uploads

### Objectives

- Batch multi-field entry with `st.form`: one rerun per record.
- Validate an uploaded CSV in four steps.
- Keep saves behind the submit flag.

### Prerequisites

Prerequisite badge: Chapter 10 (Forms, Validation, and File Uploads) — non-blocking: attempt the lab even without the badge. A form suspends rerun triggering until `st.form_submit_button` — the only button allowed inside.

### Time Box

70 minutes.

### Setup

With the venv active, create `review_desk.py` (T1–T3) and `upload_lab.py` (T4–T6). Save this as `bad_upload.csv` for T5:

```csv
week,stall,covers,queue_min
2026-W13,Invalid Stall,not_a_number,7.0
```

### Tasks

**T1 — See the rerun fence.** Create `review_desk.py` with this minimal form and run `streamlit run review_desk.py`:

```python
import streamlit as st

st.title("Rerun Fence Demo")

with st.form("queue_settings"):
    target_wait = st.number_input("Target wait (minutes)", 0, 30, 8)
    open_now = st.checkbox("Stall is open")
    if st.form_submit_button("Apply"):
        st.success(f"Saved: target wait {target_wait} minutes, open={open_now}")
```

Drag the input and toggle the checkbox. **Checkpoint W8.1: nothing happens as you edit — no rerun — until Apply triggers exactly one rerun with the committed values.**

**T2 — Build the review form with validation.** Extend `review_desk.py` into the full Stall Review Desk:

```python
import pandas as pd

STALLS = [
    "Tian Tian Chicken Rice",
    "Ah Hock Fried Kway Teow",
    "Uncle Lim's Bak Kut Teh",
    "Katong Laksa Corner",
    "Mama Veggie Delight",
]

if "reviews" not in st.session_state:
    st.session_state["reviews"] = []


def validate(reviewer: str, rating: int, queue_min: float, comments: str) -> list[str]:
    """Return a list of blocking problems; empty means the review is acceptable."""
    problems = []
    if len(reviewer.strip()) < 2:
        problems.append("Reviewer name needs at least 2 characters.")
    if rating < 1 or rating > 5:
        problems.append("Rating must be between 1 and 5.")
    if queue_min < 0 or queue_min > 60:
        problems.append("Queue time must be between 0 and 60 minutes.")
    if len(comments.strip()) < 20:
        problems.append("Comments need at least 20 characters so others can learn from them.")
    return problems


with st.form("review_form"):
    reviewer = st.text_input("Your name")
    stall = st.selectbox("Stall", STALLS)
    rating = st.slider("Overall rating", 1, 5, 3)
    queue_min = st.number_input("How long did you queue? (minutes)", 0.0, 60.0, 5.0, 0.5)
    would_return = st.checkbox("I would queue here again")
    comments = st.text_area("What did you think?", height=120)
    submitted = st.form_submit_button("Submit review")

if submitted:
    problems = validate(reviewer, rating, queue_min, comments)
    if problems:
        for problem in problems:
            st.error(problem)
    else:
        st.session_state["reviews"].append(
            {"reviewer": reviewer.strip(), "stall": stall, "rating": rating,
             "queue_min": queue_min, "would_return": would_return,
             "comments": comments.strip()}
        )
        st.success("Review recorded. Kamsiah — thanks for sharing!")
```

Submit with a one-letter name and a two-word comment. **Checkpoint W8.2: two red banners appear — "Reviewer name needs at least 2 characters." and "Comments need at least 20 characters so others can learn from them." — and no row is added.** The validator returns every problem in one pass.

**T3 — Submit a valid review.** Enter a name, rating 4, queue 12.0, tick the checkbox, and write a twenty-plus-character comment (for example "The rice was fragrant and the queue moved fast at lunch."). Then append the tally view and save:

```python
if st.session_state["reviews"]:
    st.subheader("Reviews so far")
    st.dataframe(pd.DataFrame(st.session_state["reviews"]), use_container_width=True)
    avg = pd.DataFrame(st.session_state["reviews"])["rating"].mean()
    st.metric("Average rating collected this session", f"{avg:.1f} / 5")
else:
    st.info("No reviews yet — be the first.")
```

**Checkpoint W8.3: the green success message appears, the table shows one row, and the average reads "4.0 / 5".** Submissions live in session state: they survive reruns and vanish when the session ends.

**T4 — Validate an upload in four steps.** Create `upload_lab.py`:

```python
import pandas as pd
import streamlit as st

st.title("Upload Validation Lab")

REQUIRED_COLUMNS = {"week", "stall", "covers", "revenue_sgd"}

file = st.file_uploader("Upload a stall revenue CSV", type=["csv"])

if file is not None:
    if file.size > 5_000_000:
        st.error(f"{file.name} is {file.size / 1_000_000:.1f} MB — the limit is 5 MB.")
        st.stop()
    try:
        df = pd.read_csv(file)
    except Exception as exc:
        st.error(f"Could not parse {file.name} as CSV: {exc}")
        st.stop()
    missing = REQUIRED_COLUMNS - set(df.columns)
    if missing:
        st.error(f"Missing columns: {', '.join(sorted(missing))}")
        st.stop()
    st.success(f"Loaded {len(df)} rows from {file.name}.")
    st.dataframe(df.head())
```

Upload the book's `hawker_sales.csv`. **Checkpoint W8.4: the green message reads "Loaded 60 rows from hawker_sales.csv." and the preview shows the first five rows** — the four checks passed cheapest first.

**T5 — Reject a bad file.** Upload `bad_upload.csv` from Setup. **Checkpoint W8.5: a red banner reads "Missing columns: revenue_sgd" and nothing renders below it**, because `st.stop()` halts first. The real rejection happened server-side, by inspecting parsed columns — not by trusting the browser's type filter.

**T6 — Prove why saves live behind the submit flag.** Temporarily move the `validate` call outside `if submitted:` and add `st.button("Unrelated click")`; save and press it. **Checkpoint W8.6: the red banners appear on every unrelated rerun** — a submission happens exactly once per form submit. Restore the placement.

### Stretch Goal

Add `accept_multiple_files=True`, loop over the uploads, and render one validated row count per file.

### Rubric

| Criterion | Developing | Proficient | Exemplary |
|---|---|---|---|
| Form semantics | Edits rerun | W8.1 observed | Names form-excluded widgets |
| Validation design | One error per rerun | W8.2 observed | Orders checks cheap-first |
| Upload safety | Parsed unchecked | W8.4 and W8.5 observed | Explains MIME distrust |
| Save placement | Fires on any rerun | W8.6 observed | States submit-flag rule |
### What You Learned

You watched a form fence off reruns, so composing a six-field review costs one rerun instead of six. You built a validator that reports every blocking problem in one pass and a four-step upload ritual with colored feedback and `st.stop()`. And you proved why saves belong behind the submit flag.

## Lab W9 — The Revenue Predictor

### Objectives

- Train a regressor behind a Train button; store the artifact as bytes.
- Serve single predictions from a form and batch predictions from a table.
- Compare two regressors by test MAE.

### Prerequisites

Prerequisite badge: Chapter 11 (Machine Learning Workflows) — non-blocking: attempt the lab even without the badge; every sklearn call is commented. Training is slow and occasional; serving is fast and constant — this lab keeps them apart.

### Time Box

80 minutes.

### Setup

From `streamlit-workbook/` with the venv active, install the ML packages and create `predictor.py`:

```bash
pip install scikit-learn joblib
```

### Tasks

**T1 — Lay the data foundation.** Create `predictor.py` with this content and run it with `streamlit run`:

```python
import io

import joblib
import pandas as pd
import streamlit as st
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

st.set_page_config(page_title="Revenue Predictor", layout="centered")

FEATURES = ["covers", "avg_queue_min"]
TARGET = "revenue_sgd"


@st.cache_data
def load_data() -> pd.DataFrame:
    """Illustrative sample data: 12 weeks x 5 stalls, Maxwell Food Centre."""
    return pd.read_csv("data/hawker_sales.csv")


st.title("Hawker Revenue Predictor")

df = load_data()
st.dataframe(df.head(), use_container_width=True)  # illustrative sample data
```

**Checkpoint W9.1: the preview shows the five 2026-W01 rows, and `FEATURES` names exactly two CSV columns** — the feature list is the training/serving contract, kept in one place.

**T2 — Train behind a button.** Add the fitting function and the Train block:

```python
def fit_model(df: pd.DataFrame):
    """Fit the regressor and return model bytes plus the test MAE."""
    X = df[FEATURES]
    y = df[TARGET]
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42
    )
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    mae = float(mean_absolute_error(y_test, model.predict(X_test)))
    buffer = io.BytesIO()
    joblib.dump(model, buffer)
    return buffer.getvalue(), mae


st.subheader("1. Train")
if st.button("Train model", type="primary"):
    with st.spinner("Fitting RandomForestRegressor..."):
        model_bytes, mae = fit_model(df)
    st.session_state["model_bytes"] = model_bytes
    st.session_state["mae_sgd"] = mae
    st.success("Model trained and stored in session state.")

if "model_bytes" in st.session_state:
    mae = st.session_state["mae_sgd"]
    model = joblib.load(io.BytesIO(st.session_state["model_bytes"]))

    st.subheader("2. Evaluate")
    st.metric("Test MAE (SGD)", f"{mae:,.0f}")
```

Press *Train model*. **Checkpoint W9.2: a green success banner appears and Test MAE (SGD) shows a positive value — on the illustrative sample with `random_state=42` it lands near 1,450 SGD (the exact figure varies slightly with your scikit-learn build); pressing Train again gives the identical number** because the seed pins both split and forest. `fit_model` serializes the estimator with `joblib` and stores the *bytes* in session state — the round-trip a deployment does with a file or object store.

**T3 — Serve single predictions from a form.** Add inside the `if "model_bytes"` block:

```python
    st.subheader("3. Predict a single week")
    with st.form("predict_form"):
        covers = st.number_input("Expected covers", 200, 2000, 900)
        queue = st.number_input("Expected average queue time (min)", 1.0, 15.0, 7.0, 0.5)
        if st.form_submit_button("Predict revenue"):
            one_row = pd.DataFrame({"covers": [covers], "avg_queue_min": [queue]})
            pred = float(model.predict(one_row)[0])
            st.success(f"Predicted weekly revenue: S${pred:,.2f}")
```

Submit the defaults (covers 900, queue 7.0) twice. **Checkpoint W9.3: the prediction renders in Singapore dollars — the defaults land near S$7,386.89 — and identical inputs give the identical figure.** The one-row DataFrame uses exactly the training feature names.

**T4 — Batch-score the history.** Add inside the same block:

```python
    st.subheader("4. Batch predict")
    if st.button("Predict for every historical row"):
        batch = df[FEATURES].copy()
        df["predicted_revenue_sgd"] = model.predict(batch)
        st.dataframe(
            df[["week", "stall", TARGET, "predicted_revenue_sgd"]],
            use_container_width=True,
        )
```

Press the batch button. **Checkpoint W9.4: the table shows exactly 60 rows — twelve weeks times five stalls — with actual `revenue_sgd` beside each prediction**, from one vectorized `predict` call.

**T5 — Compare a second regressor.** In `fit_model`, swap `RandomForestRegressor(...)` for `LinearRegression()` (adding the import), retrain, record the MAE, then swap back. **Checkpoint W9.5: LinearRegression's MAE lands near 1,365 SGD versus the forest's near 1,450 — both reproducible.** You just did model selection inside a Streamlit app, decided by a metric.

**T6 — Guard the untrained state.** Open a fresh tab (F5). **Checkpoint W9.6: without pressing Train, the page shows only the preview and the Train button — no MAE, no predict form — because every serving block sits behind `if "model_bytes" in st.session_state:`.**

### Stretch Goal

Replace the random split with a time-based one — train on the first ten weeks, test on the last two — and compare the MAE: time-ordered data can flatter a shuffled split.

### Rubric

| Criterion | Developing | Proficient | Exemplary |
|---|---|---|---|
| Train/serve split | Retrains per rerun | W9.2 observed | Explains event-in-state |
| Feature contract | Ad-hoc orders | FEATURES everywhere | Names the drift failure |
| Metric literacy | Units missing | W9.2 and W9.5 reproducible | Corrects the percent myth |
| Batch inference | Python loop | W9.4 one call | Knows when to move it out |
### What You Learned

You kept training and serving separate: one button event produced a serialized artifact, and every serving rerun read those bytes without retraining. You served single and batch predictions through the same `FEATURES` contract, compared two regressors by test MAE, and saw the untrained state guarded explicitly.


> **Coach's Tip — Display the training timestamp next to the MAE.** A metric without provenance invites stale-model mistakes. Add `st.session_state["trained_at"] = pd.Timestamp.now()` in the Train block and render it under the MAE — one line that turns "is this model fresh?" into a glance.

> **Pitfall Trap — Serving features the model never saw by name.** Estimators fitted on a DataFrame remember the training column names; predicting on missing, renamed, or reordered columns gives a warning at best and a silently wrong matrix at worst. Keep one `FEATURES` constant for every serving input.

## Lab W10 — The Food Concierge Chatbot

### Objectives

- Build the chat loop with `st.chat_message`, `st.chat_input`, and session-state history.
- Stream a deterministic mock answer with `st.write_stream`.
- Add a fallback and a length cap before any real provider.

### Prerequisites

Prerequisite badge: Chapter 12 (Chatbots and LLM Apps) — non-blocking: attempt the lab even without the badge; the assistant runs offline with no API keys. A *conversation history* is a list of role/content dicts you own — `st.session_state["messages"]` — and every rerun redraws the transcript from it.

### Time Box

60 minutes.

### Setup

With the venv active, create `food_concierge.py`. The assistant answers from the illustrative sample data with keyword rules — free, instant, deterministic — and the same loop later accepts a real provider with one function changed:

```bash
ls data/hawker_sales.csv
```

### Tasks

**T1 — Start the conversation.** Create `food_concierge.py` with the greeting and transcript loop, then run `streamlit run food_concierge.py`:

```python
import pandas as pd
import streamlit as st

st.set_page_config(page_title="Maxwell Food Concierge")


@st.cache_data
def load_data() -> pd.DataFrame:
    """Illustrative sample data: 12 weeks x 5 stalls."""
    return pd.read_csv("data/hawker_sales.csv")


st.title("Maxwell Food Concierge")
st.caption("Offline demo assistant over illustrative sample data — no API keys needed.")

if "messages" not in st.session_state:
    st.session_state["messages"] = [
        {
            "role": "assistant",
            "content": "Welcome! Ask me: **which stall is busiest?** or **what was revenue last week?**",
        }
    ]

for msg in st.session_state["messages"]:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])
```

**Checkpoint W10.1: the greeting bubble appears on first load without any input** — the transcript is drawn by looping over the history list; the list is the conversation.

**T2 — Add the answer engine and input loop.** Append above the transcript loop:

```python
def busiest_stall_answer(df: pd.DataFrame) -> str:
    totals = df.groupby("stall")["revenue_sgd"].sum().sort_values(ascending=False)
    top = totals.index[0]
    return (
        f"Across all {df['week'].nunique()} weeks, **{top}** leads total revenue "
        f"at S${totals.iloc[0]:,.2f}. Runner-up: {totals.index[1]} "
        f"(S${totals.iloc[1]:,.2f})."
    )


def last_week_answer(df: pd.DataFrame) -> str:
    latest = df["week"].max()
    rows = df[df["week"] == latest].sort_values("revenue_sgd", ascending=False)
    listing = ", ".join(
        f"{row.stall} S${row.revenue_sgd:,.0f}" for row in rows.itertuples()
    )
    return f"In {latest} (the latest week in the sample), takings were: {listing}."


def fallback_answer() -> str:
    return (
        "I can answer two things from the sample data: which stall is busiest, "
        "and what revenue looked like last week. Try one of those!"
    )


def mock_reply(question: str) -> str:
    q = question.lower()
    if any(k in q for k in ["busiest", "top stall", "best seller", "most popular"]):
        return busiest_stall_answer(load_data())
    if any(k in q for k in ["last week", "latest week", "revenue", "takings"]):
        return last_week_answer(load_data())
    return fallback_answer()
```

Replace the end of the script (after the loop) with:

```python
prompt = st.chat_input("Ask about the stalls")
if prompt:
    st.session_state["messages"].append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)
    with st.chat_message("assistant"):
        st.markdown(mock_reply(prompt))
    st.session_state["messages"].append(
        {"role": "assistant", "content": mock_reply(prompt)}
    )
```

Type **which stall is busiest?** and press Enter. **Checkpoint W10.2: the answer names Tian Tian Chicken Rice as leader at S$118,791.45 and Uncle Lim's Bak Kut Teh as runner-up at S$104,431.94, across 12 weeks** — computed live from the sample data.

**T3 — Ask about the latest week.** Type **what was revenue last week?** **Checkpoint W10.3: the answer begins "In 2026-W12 (the latest week in the sample), takings were:" and lists the five stalls in descending order — Uncle Lim's Bak Kut Teh S$10,583, Tian Tian Chicken Rice S$9,051, Katong Laksa Corner S$7,795, Ah Hock Fried Kway Teow S$6,925, Mama Veggie Delight S$6,257.** Scrolling up shows the whole transcript intact: every rerun redraws it from history.

**T4 — Stream the answer word by word.** In the `if prompt:` block, replace the assistant bubble and append with a streaming render:

```python
def reply_chunks(reply: str):
    for word in reply.split(" "):
        yield word + " "


with st.chat_message("assistant"):
    full = st.write_stream(reply_chunks(mock_reply(prompt)))
st.session_state["messages"].append({"role": "assistant", "content": full})
```

Ask the busiest-stall question again. **Checkpoint W10.4: the answer appears word by word, and later interactions never duplicate or reorder past turns** — rendering reads history; only submission appends.

**T5 — Meet the fallback.** Type **where can I find good char kway teow in Jurong?** **Checkpoint W10.5: the assistant replies with the fallback menu verbatim** — an honest boundary instead of a hallucinated answer outside its data.

**T6 — Cap the input length.** Change the top of the `if prompt:` block to guard first:

```python
if prompt:
    if len(prompt) > 300:
        st.session_state["messages"].append(
            {
                "role": "assistant",
                "content": "That question is a bit long for me — keep it under 300 characters.",
            }
        )
        st.rerun()
    st.session_state["messages"].append({"role": "user", "content": prompt})
```

Paste a paragraph longer than 300 characters and press Enter. **Checkpoint W10.6: the assistant declines with the length message and no user turn is processed** — the cap bounds request size before any engine call.

### Stretch Goal

Add a sidebar *New conversation* button that resets `st.session_state["messages"]` to the greeting list and calls `st.rerun()`, then shape `mock_reply` into a provider-style generator reading `CONCIERGE_API_KEY` from `os.environ`.

### Rubric

| Criterion | Developing | Proficient | Exemplary |
|---|---|---|---|
| Chat loop | Turns duplicate | W10.2 to W10.4 observed | States append-once |
| Data-grounded | Hardcoded strings | W10.2 and W10.3 live | Explains cached reads |
| Guardrails | Missing fallback | W10.5 and W10.6 work | Adds rate limits |
| Streaming discipline | Engine re-invoked | W10.4 stored once | Explains cost doubling |
### What You Learned

You built the full chat loop: history as a session-state list, the transcript drawn from it, turns appended exactly once at submission. Your mock engine computed real answers from the cached data and streamed them word by word, with honest boundaries added before any real provider.

---

# Part II — Debugging Challenges

Each challenge gives a symptom narrative, a complete but buggy app you can run, and a diagnosis worksheet to complete in writing before you open the answer key in Part V. Run the code, observe the symptom, fill in every worksheet prompt, form your fix hypothesis — then read the key. Writing the diagnosis first is the exercise.

## Debugging Challenge D1 — The Cache That Lies

### The Symptom

The Maxwell committee built a "clean-up dashboard" over `hawker_sales.csv`. It worked on Monday. By Wednesday, the covers total had fallen from 54,514 to a number nobody could explain; rows kept disappearing as members played with the minimum-covers slider, and setting it back to 0 never brought them back; and after the data steward refreshed the CSV with a corrected export, the dashboard still showed the shrunken picture until the server restarted. The verdict: "the cache is lying to us." Prove the cache is honest and find who poisoned it.

### The Buggy App

Save as `d1_buggy.py` beside `data/hawker_sales.csv` and run `streamlit run d1_buggy.py`. It is complete and runnable — and wrong:

```python
import time
import streamlit as st
import pandas as pd

st.set_page_config(page_title="D1 — The Cache That Lies")


@st.cache_resource
def load_sales():
    time.sleep(1)  # stand-in for a slow database query
    return pd.read_csv("data/hawker_sales.csv")


st.title("Committee Clean-Up Dashboard")
st.caption("Illustrative sample data — Maxwell Food Centre.")

sales = load_sales()  # one shared object for every session

st.sidebar.header("Cleanup controls")
min_covers = st.sidebar.slider("Hide weeks under this many covers", 0, 1500, 0)

# "Optimisation": drop weak weeks once, so every later rerun is clean.
sales.drop(sales[sales["covers"] < min_covers].index, inplace=True)

st.metric("Total covers (after cleanup)", f"{sales['covers'].sum():,}")
st.metric("Rows remaining", len(sales))
st.dataframe(sales, hide_index=True, height=240)
```

To reproduce the full symptom: drag the slider to 800 (rows vanish), set it back to 0 — the rows stay gone. A second browser tab inherits the shrunken table; refreshing changes nothing. Only a server restart brings the data back.

### Diagnosis Worksheet

Answer each prompt in writing, in order, before touching the answer key.

1. **What changed between reruns?** List every piece of state involved — the slider value, the `sales` variable, `st.session_state`, the cache — and say whether it survives rerun to rerun, and for whom (this session, or every session).
2. **What does the decorator return?** On a `cache_resource` hit, does each caller receive a fresh copy or the same object the first caller received? What does that imply for two tabs?
3. **Who mutated, and when?** Find the exact line that modifies the DataFrame. Does it run every rerun or once? When the slider moves from 0 to 800, how many rows drop — and from *which* object?
4. **Why is the damage permanent?** Explain why setting the slider back to 0 drops nothing, why a second tab sees the shrunken frame, and why only a server restart (or editing the decorated function, which changes its cache key) restores the data.
5. **Why did the CSV refresh not help?** The steward replaced the file on disk. What does `load_sales()` return on the next rerun, and why do the corrected rows never appear?
6. **Form your fix.** State two candidate fixes — one that changes the decorator, one that keeps it but changes one line of the mutation — and predict the trade-off of each.
7. **Prove it.** Name a ten-second experiment in the running app that shows the root cause to a skeptic (hint: display something that distinguishes the shared object from a per-session copy, then compare two tabs).

## Debugging Challenge D2 — The Vanishing Counter

### The Symptom

A hawker-stall association built a queue-ticket kiosk: staff press "Call next number" per customer. The developer saw 1 on the first press and shipped it. In the break room it fails within a minute: presses show 1, then 1, then 1 — and the display falls back to 0 the moment anything else happens. The "Skip" button never does anything, yet the developer insists "the state code is right there."

### The Buggy App

Save as `d2_buggy.py` and run `streamlit run d2_buggy.py`. It is complete and runnable — and wrong:

```python
import streamlit as st

st.set_page_config(page_title="D2 — The Vanishing Counter")

st.title("Queue Ticket Kiosk")
st.caption("Press *Call next number* as each customer is served.")

# Start every run from a clean slate so numbers never go stale.
st.session_state["count"] = 0


def call_next():
    st.session_state["count"] += 1


def skip_customer():
    st.session_state["count"] = st.session_state.get("count", 0)


st.button("Call next number", on_click=call_next)
st.button("Skip", on_click=skip_customer)

ticket = st.session_state["count"]
st.metric("Now serving", ticket)
st.caption(f"Button value right now: {st.button('Call next number (probe)')}")
```

To reproduce the full symptom: press *Call next number* three times slowly — the metric shows 1, then 1, then 1 (each click rerun wipes the count before the callback's increment displays). Press *Call next number*, then immediately the probe button: the probe rerun shows *Now serving* back at 0. Skip never changes the display.

### Diagnosis Worksheet

Answer each prompt in writing, in order, before touching the answer key.

1. **Trace one click rerun, line by line.** List what executes in order — including the callback, which runs *before* the script body. At which exact line does the increment die, and why?
2. **What is the callback's result up against?** The callback adds 1 before the script body runs. Which line in the body then overwrites it, and what does that line believe it is doing?
3. **What does the display show during the click rerun versus the following rerun, and why?** Careful: the initialization runs before the metric renders on every rerun.
4. **What does the button return on reruns where it was not clicked?** State Streamlit's button semantics — a button is a *transient* input — and explain why the probe caption matters.
5. **Diagnose the Skip button.** `skip_customer` reads the current value and assigns it back. Why does the display never change, and what was the developer probably trying to build?
6. **Form your fix.** Write the guarded-initialization line that replaces the bare assignment, and state the rule it follows (a key is created once per session, not once per rerun).
7. **Prove it.** Describe the two-interaction experiment (click, then any other interaction) that shows the difference in under a minute.

---

# Part III — Architecture Worksheet

## Design Brief

The Maxwell Food Centre management association wants a **multipage machine-learning review app** its committee and stall owners use daily: one Streamlit process, four pages, deployed on Streamlit Community Cloud. Work through the worksheet as a real engagement — the model answer in Part V is one defensible design, not the only one.

**Product requirements.**

- **Overview page.** Headline metrics for the centre (total revenue, total covers, average spend) and the top stall, drawn from the shared `hawker_sales.csv` (illustrative sample data in development; production data arrives as weekly CSV uploads).
- **Insights page.** A stall selector plus revenue and queue-time trends, side by side.
- **Predict page.** The Lab W9 predictor: a Train button, the test MAE, single-week inputs, and a batch table; artifacts are per-session, retrained after uploads.
- **Upload page.** A validated CSV upload appending a new week of rows, passing the four-step ritual (size, parse, required columns, content ranges), each upload recording who and when.
- **Model behavior.** Training is an explicit button event per session; the artifact travels as serialized bytes, as in Lab W9; the loader is cached process-wide with a policy you choose.
- **Security posture.** Community Cloud with secrets in the platform's store, nothing secret in git, uploads capped, and a lightweight viewer gate — the revenue data is commercially sensitive.

**Constraints.** State keys are global across pages, so names must be owner-prefixed. Cached functions are global across sessions, so nothing per-user may enter `cache_data` or `cache_resource`. The entry script must stay cheap. Pin widget identities with keys so layout edits do not reset choices.

## Worksheet

Complete every cell; treat the tables as a design document a colleague could implement without asking you a question.

### Section 1 — Page Map

For each page write a one-sentence purpose, the widgets it needs, and the session-state keys it owns (owner-prefixed).

| Page | Purpose — write one sentence | Widgets — list the controls | State keys — name them, owner-prefixed |
|---|---|---|---|
| Overview | ______________________ | ______________________ | ______________________ |
| Insights | ______________________ | ______________________ | ______________________ |
| Predict | ______________________ | ______________________ | ______________________ |
| Upload | ______________________ | ______________________ | ______________________ |

### Section 2 — State Inventory

Name each key, give its type and initial value, and say which page writes it and which read it. Every key must have exactly one owner.

| State need | Key name — you choose it | Type and initial value | Written by | Read by |
|---|---|---|---|---|
| The fitted model artifact (bytes) | ______________ | ______________ | ______________ | ______________ |
| The last training's test MAE | ______________ | ______________ | ______________ | ______________ |
| The timestamp of the last training | ______________ | ______________ | ______________ | ______________ |
| The validated upload log for this session | ______________ | ______________ | ______________ | ______________ |
| The stall selected on the Insights page | ______________ | ______________ | ______________ | ______________ |
| A rerun counter used for debugging | ______________ | ______________ | ______________ | ______________ |

### Section 3 — Cache Plan

For each expensive function, choose the decorator, list the arguments that form its cache key, set the policy (TTL, max entries, spinner text), and justify the choice in one sentence.

| Function | Decorator — cache_data or cache_resource | Arguments hashed | Policy — TTL, max entries, spinner | Why this decorator — one sentence |
|---|---|---|---|---|
| `load_centre_data()` — reads the merged CSV | ______________ | ______________ | ______________ | ______________ |
| `stall_metrics(df, stall)` — per-stall aggregates | ______________ | ______________ | ______________ | ______________ |
| `fit_regressor(df)` — if training moves into a cache | ______________ | ______________ | ______________ | ______________ |
| `parse_upload(file)` — parses one uploaded file | ______________ | ______________ | ______________ | ______________ |

### Section 4 — Risk and Validation

For each risk, name where it bites and the concrete validation or guard you will ship.

| Risk | Where it bites — page and moment | Your guard — the exact check or mechanism |
|---|---|---|
| Uploaded CSV has missing columns | ______________ | ______________ |
| Uploaded file is oversized (say 50 MB) | ______________ | ______________ |
| Upload passes parse but holds absurd values (covers = 0, negative revenue) | ______________ | ______________ |
| Committee member retrains on stale data and trusts old predictions | ______________ | ______________ |
| Per-user data leaks into a shared cache | ______________ | ______________ |
| Secret accidentally committed to git | ______________ | ______________ |

### Section 5 — Deployment Checklist

For each item, write what "done" looks like for *this* app, then tick it when your deployment matches.

| Check | What done looks like — write your criterion | Done |
|---|---|---|
| Pinned dependencies | ______________________ | ______ |
| Secrets out of git and into the cloud store | ______________________ | ______ |
| Repo hygiene (.gitignore covers the right files) | ______________________ | ______ |
| Upload limits match the platform's ceiling | ______________________ | ______ |
| Viewer gate active on every page | ______________________ | ______ |
| Failure behavior is friendly, not a raw traceback | ______________________ | ______ |
| Fresh-clone run works first try | ______________________ | ______ |
---

# Part IV — Certification Quiz

Twenty questions across all fourteen chapters, mixed multiple-choice and true/false, in chapter order. Answer closed-book; aim for sixteen or more correct. Allow thirty minutes.

**Question 1.** What does a widget call such as `st.slider("Min covers", 0, 1500)` do? (A) Stores a value in a database. (B) Draws the control in the browser and returns its current value to your script. (C) Registers an on-change handler. (D) Renders a static placeholder.

**Question 2.** True or false: when a user moves a slider, Streamlit re-executes only the portion of the script downstream of that slider, leaving the rest of the previous page intact.

**Question 3.** A teammate stores a computed summary in a bare module-level variable inside an *imported* helper module. Its true scope? (A) Recreated every rerun, like a local. (B) Persistent per browser session. (C) Created once per process and shared by all users. (D) Cached automatically as a module global.

**Question 4.** True or false: running `python app.py` is a valid way to serve a Streamlit app, as long as the script has no syntax errors.

**Question 5.** In the classic buggy counter (`count = 0` in the body, incremented inside `if st.button(...)`), why does the display read 1 no matter how many clicks? (A) The button returns `True` once per session. (B) The local `count` is rebuilt from 0 on every rerun, so the increment never accumulates. (C) Streamlit deduplicates identical reruns. (D) The `if` statement is `False` after the first click.

**Question 6.** Where may your script write a widget-backed key like `st.session_state["min_covers"]`? (A) Anywhere, anytime. (B) Only before the widget is instantiated, or inside a callback. (C) Only in the widget's parameters. (D) Only after instantiation.

**Question 7.** Which decorator belongs above a function that loads a fitted scikit-learn model to be shared by all sessions? (A) `@st.cache_data(ttl=3600)` (B) `@st.cache_resource` (C) `@st.fragment` (D) `@st.cache_data(max_entries=1)`

**Question 8.** You mutate a `@st.cache_resource` function's returned DataFrame with `inplace=True`. What happens? (A) Nothing: private copies. (B) Silently discarded on the next rerun. (C) The change hits the one shared object — every session sees it. (D) Streamlit raises `CachingError`.

**Question 9.** True or false: `st.columns([2, 1])` gives the first column exactly twice the width of the second on desktop, and the columns stack vertically on a phone-width viewport.

**Question 10.** A user sorts a `st.dataframe` by revenue and selects the top row. What does `event.selection.rows` contain? (A) The row's data as a dictionary. (B) An integer position into the original DataFrame; retrieve with `.iloc`. (C) The row's index label; retrieve with `.loc`. (D) A copy of the whole DataFrame.

**Question 11.** True or false: `st.table` is the better choice for a 100,000-row dataset because it renders every row, so users can scroll the full data.

**Question 12.** Which Altair encoding type codes declare `week` labels (ordered strings like "2026-W01"), `revenue_sgd` (numbers), and `stall` (unordered names)? (A) `:T`, `:Q`, `:N` (B) `:O`, `:Q`, `:N` (C) `:O`, `:Q`, `:O` (D) `:N`, `:Q`, `:N`

**Question 13.** True or false: it is safe to build a Matplotlib figure inside an `@st.cache_resource` function and render it with `st.pyplot`, because the figure is created once and reused efficiently.

**Question 14.** In a multipage app built with `st.navigation`, a user interacts with a widget on the Weekly Trends page. What executes? (A) Only the Weekly Trends function. (B) The entry script and the Weekly Trends function. (C) The entry script and all pages. (D) Only the lines after the widget call.

**Question 15.** A cached loader serves three pages, plus small formatting helpers. Where do they live? (A) Loader copied per page; helpers in the entry script. (B) Loader and helpers in `utils/`, imported by all. (C) Loader in one page, imported by others. (D) Everything at module level in `app.py`.

**Question 16.** Which widget may never sit inside an `st.form`? (A) `st.text_area` (B) `st.file_uploader` (C) `st.button` (D) `st.number_input`

**Question 17.** After Train in Lab W9, where does the fitted model live? (A) In `st.cache_resource`; reruns share it. (B) In `st.session_state` as bytes; each rerun deserializes locally. (C) In a global variable. (D) In `st.cache_data`; fresh copies.

**Question 18.** True or false: with `st.write_stream` streaming an assistant reply, Streamlit starts a new script rerun for each token the generator yields.

**Question 19.** Which AppTest sequence simulates a slider at 1000 and asserts on the metric? (A) `at = AppTest.from_file("app.py"); at.run(); at.slider[0].set_value(1000).run(); assert ...` (B) `at.run(); at.metric[0].value = 1000` (C) `AppTest.from_file("app.py").run().slider.set(1000)` (D) AppTest cannot simulate sliders.

**Question 20.** A teammate committed `.streamlit/secrets.toml` last week, deleted this morning. Correct response? (A) Nothing: deletion removes it from history. (B) Treat it as leaked: rotate the key and use only the secret store. (C) Force-push a rewrite. (D) `.gitignore` it and keep the key.

---

# Part V — Answer Keys

Everything below is for checking. For every lab, the key gives the expected observation per checkpoint; the complete correct code for each write-code task is the task listing it accompanies in Part I. The debugging keys walk the full diagnosis with corrected code; the quiz key restates every question with answer and rationale; the last section answers all seventy Self-Check questions from the fourteen chapters.

## Lab Answer Keys

**W1.** W1.1 — a version such as `1.41.1` prints; `ModuleNotFoundError` means the venv is inactive. W1.2 — **S$461,411**, **54,514**, **7.3**, twelve-point line (revenue 461,411.13 as `,.0f`; covers 54,514; mean 7.32 as `.1f`). W1.3 — the box ends with `FileNotFoundError` at the `pd.read_csv` frame. W1.4 — Katong shows **S$7,794.84** and its twelve points. W1.5 — update within two seconds of saving, once *Always rerun* is chosen. W1.6 — only activation then `streamlit run app.py` are needed.

**W2.** W2.1 — "Reruns this session: 1" on first load; `st.session_state.setdefault("runs", 0) + 1` writes the increment back. W2.2 — three changes take the caption to **4**. W2.3 — with `runs = 1` at module level the caption never moves; the correct counter is `st.session_state.setdefault("runs", 0) + 1`. W2.4 — the second tab counts independently. W2.5 — one `RERUN` line per interaction. W2.6 — each *Refresh* click adds exactly 1: `st.rerun()` restarts the current session only.

**W3.** W3.1 — the wrong counter sticks at "Count: 1": the local rebuilds from zero before any increment. W3.2 — the fixed counter reads 1, 2, 3, 4, 5 and survives unrelated interactions. W3.3 — after slider 800, two stalls deselected, and *Reset filters*: all five stalls selected, slider 0, Rows shown **60**, Revenue shown **S$461,411**; the callback writes both keys *before* instantiation. W3.4 — rewording without a key resets the slider; with `key="min_covers"` the value survives. W3.5 — the trailing assignment raises a red `StreamlitAPIException` (cannot modify after instantiation). W3.6 — typing moves nothing; the counter advances exactly 1 on Enter or blur.

**W4.** W4.1 — the spinner shows for about two seconds once; later interactions are instant. W4.2 — first visits compute; revisits in any order are instant; five stalls means exactly **five** entries. W4.3 — with the in-place drop a fresh session still sees the column missing; with `.copy()` every fresh session sees all six columns. W4.4 — *Clear cache* makes the next access show the spinner exactly once. W4.5 — renaming the function recomputes each stall's first visit; the key includes the function's code. W4.6 — different `_token` values give identical results; underscore parameters are excluded from the hash.

**W5.** W5.1 — both controls sit in the sidebar; a narrow window collapses it behind a toggle. W5.2 — **S$461,411**, **54,514**, **S$8.46**, **7.3**, all from the single `filtered` frame. W5.3 — side-by-side on desktop; stacked below roughly phone width. W5.4 — rows hidden by default; expanded, a bounded sortable pane with CSV download. W5.5 — `[2, 1]` renders roughly two-thirds / one-third. W5.6 — with `use_container_width=False` the grid scrolls inside its own pane.

**W6.** W6.1 — Revenue **"SGD 118,791.45"**, Avg spend **"SGD 8.58"**, share bars **26%, 23%, 19%, 18%, 15%**. W6.2 — clicking Tian Tian renders "Tian Tian Chicken Rice — latest week" with **S$9,051** and delta **"-5,202 SGD"** (9,051.16 in W12 minus 14,253.61 in W11); the event returns integer positions, read with `league.iloc[picked[0]]`. W6.3 — the quick path draws five lines in one call. W6.4 — weeks in calendar order, colors per stall, hover shows all three values. W6.5 — the Plotly panel shows the mode bar. W6.6 — a static image, legend outside right, rebuilt fresh per rerun.

**W7.** W7.1 — the utils import prints "utils import ok". W7.2 — the pages import prints "pages import ok" because the functions hold no top-level widget calls. W7.3 — the sidebar lists the three pages; each renders only its own title and widgets; the Explorer URL contains `stalls`. W7.4 — the entry-script counter advances on every interaction on every page. W7.5 — toggle off shows three entries; toggle on adds Admin on the next rerun. W7.6 — after Home, Trends is instant on first visit: one process-wide cache serves every page and session.

**W8.** W8.1 — edits trigger nothing; Apply triggers exactly one rerun with committed values. W8.2 — the one-letter name and short comment produce exactly two red banners ("Reviewer name needs at least 2 characters." and "Comments need at least 20 characters so others can learn from them.") and no new row. W8.3 — the valid review shows the green message, one row, and Average rating **"4.0 / 5"**. W8.4 — uploading `hawker_sales.csv` shows "Loaded 60 rows from hawker_sales.csv." plus the preview. W8.5 — `bad_upload.csv` shows "Missing columns: revenue_sgd" and nothing below, because `st.stop()` halts first. W8.6 — moving `validate` outside `if submitted:` shows the banners on every rerun.

**W9.** W9.1 — the preview shows the five 2026-W01 rows; `FEATURES = ["covers", "avg_queue_min"]` names exactly two CSV columns. W9.2 — the green banner and Test MAE near **1,450** (exact value varies slightly with your scikit-learn build); retraining reproduces the number because `random_state=42` pins split and forest; the artifact is joblib bytes in `st.session_state["model_bytes"]`. W9.3 — defaults predict near **S$7,386.89**, identical on resubmission. W9.4 — exactly **60 rows** from one vectorized call: `df["predicted_revenue_sgd"] = model.predict(df[FEATURES].copy())`. W9.5 — LinearRegression near **1,365** versus **1,450** — both reproducible. W9.6 — a fresh session shows only the preview and Train button.

**W10.** W10.1 — the greeting renders on first load; the transcript is the `messages` list drawn by looping. W10.2 — "which stall is busiest?" yields Tian Tian at **S$118,791.45**, runner-up Uncle Lim's at **S$104,431.94**, across 12 weeks. W10.3 — "what was revenue last week?" yields "In 2026-W12 (the latest week in the sample), takings were:" then Uncle Lim's S$10,583, Tian Tian S$9,051, Katong Laksa S$7,795, Ah Hock S$6,925, Mama Veggie S$6,257, descending. W10.4 — the reply types out word by word; the stream's return value is appended exactly once. W10.5 — the Jurong question gets the fallback verbatim. W10.6 — a 300-plus-character paste is declined with no turn processed.

## Debugging Answer Keys

### Debugging Challenge D1 — Step-by-Step Diagnosis

**Step 1 — What changed between reruns.** The slider value is widget state, persisted per session and returned fresh each rerun. `st.session_state` survives per browser tab. The `sales` variable lives one rerun — but it is *bound to the cache's object*, which is the trap. `@st.cache_resource` holds one DataFrame for the entire server process, surviving reruns, sessions, and refreshes alike.

**Step 2 — What the decorator returns.** `st.cache_resource` memoizes the *object*, not copies: every caller receives the very same Python object the first caller received. Two browser tabs therefore hold two variables pointing at one DataFrame — exactly what the two-tab reproduction demonstrates.

**Step 3 — Who mutated, and when.** The line `sales.drop(sales[sales["covers"] < min_covers].index, inplace=True)` runs on *every* rerun. Dragging the slider to 800 deletes the 43 rows with covers below 800 — from the single shared cached object, not a copy. (Sample data check: 60 rows total, 43 at or above 800, so 17 rows vanish.)

**Step 4 — Why the damage is permanent.** The rows are gone from the only object the cache will ever return; setting the slider back to 0 drops nothing, because `sales["covers"] < 0` matches no rows. A second tab inherits the shrunken frame; a refresh does not help because the cache lives in the server process. Only a restart — which rebuilds the cache — restored the data.

**Step 5 — Why the CSV refresh did not help.** `load_sales()` never re-read the file: the cache hit returns the stored object without running the body, and that object has been shrinking since Monday. Only invalidation — restart, editing the body (which changes the key), or `.clear()` — forces a fresh read. The "lying cache" was honest, serving a poisoned object.

**Step 6 — The fix.** Changing the decorator to `@st.cache_data` gives each caller a fresh copy, so in-place edits land on private copies — at the cost of copying per rerun. Keeping `cache_resource` and changing one line — `sales = load_sales().copy()` — gives every session a private working copy of one shared load: the better default. The corrected app:

```python
import time
import streamlit as st
import pandas as pd

st.set_page_config(page_title="D1 — Fixed")


@st.cache_resource
def load_sales():
    time.sleep(1)  # stand-in for a slow database query
    return pd.read_csv("data/hawker_sales.csv")


st.title("Committee Clean-Up Dashboard")
st.caption("Illustrative sample data — Maxwell Food Centre.")

sales = load_sales().copy()  # private working copy; the cache stays pristine

st.sidebar.header("Cleanup controls")
min_covers = st.sidebar.slider("Hide weeks under this many covers", 0, 1500, 0)

view = sales[sales["covers"] >= min_covers]  # filter, do not delete

st.metric("Total covers (filtered view)", f"{view['covers'].sum():,}")
st.metric("Rows shown", len(view))
st.dataframe(view, hide_index=True, height=240)
st.caption("The shared cached object is never mutated; filtering derives a view per rerun.")
```

Filtering into a *view* is cleaner than deleting rows: the dataset stays intact and the slider becomes a reversible filter.

**Step 7 — The proof.** Add `st.caption(f"Object id: {id(sales)}")`. Buggy: the id is identical in two tabs and stable across refreshes. Fixed: each tab's id differs and changes on reload — each session owns a private copy. Ten seconds, conclusive.

### Debugging Challenge D2 — Step-by-Step Diagnosis

**Step 1 — Trace one click rerun.** (1) The `on_click` callback `call_next` increments `st.session_state["count"]` to 1; (2) the body runs from the top — and `st.session_state["count"] = 0` **overwrites the increment back to 0**; (3) the buttons instantiate; (4) the metric renders 0. The increment dies at the re-initialization line, which executes on every rerun.

**Step 2 — What the callback is up against.** The callback did the right thing at the right time — callbacks run before the script body precisely so they can set up state. The bare assignment beneath it is the only bug: it treats a per-session value as a per-run constant.

**Step 3 — Click rerun versus later reruns.** With this code the click rerun also renders 0 — the initialization wipes the increment before the metric renders. The "1" seen in testing was a fresh-session ordering accident. Every later rerun renders 0; correct code gives the same number for the same state.

**Step 4 — Button semantics.** A button is a *transient* input: `True` only during its own click rerun, `False` after. Buttons do not hold state; changes must be written into `st.session_state` by a callback or behind `if st.button(...):`.

**Step 5 — The Skip button.** `skip_customer` reads the count and assigns it straight back — a no-op. The developer probably wanted "advance without serving": `st.session_state["count"] += 1` in its own callback.

**Step 6 — The fix.** Replace the bare initialization with guarded initialization, which creates the key once per session:

```python
if "count" not in st.session_state:
    st.session_state["count"] = 0
```

The corrected kiosk:

```python
import streamlit as st

st.set_page_config(page_title="D2 — Fixed")

st.title("Queue Ticket Kiosk")
st.caption("Press *Call next number* as each customer is served.")

if "count" not in st.session_state:
    st.session_state["count"] = 0  # created once per session, never per rerun


def call_next():
    st.session_state["count"] += 1


def skip_customer():
    st.session_state["count"] += 1  # advance without serving


st.button("Call next number", on_click=call_next)
st.button("Skip", on_click=skip_customer)

st.metric("Now serving", st.session_state["count"])
```

**Step 7 — The proof.** Press *Call next number* once, then click anywhere else. Buggy: the metric reads 0 and stays 0 through unrelated interactions. Fixed: it holds 1, then 2, then 3, keeping its value throughout. One minute, no tools.

## Architecture Worksheet — Model Answer

One defensible design is below; variants are acceptable if the reasoning holds. The principles: owner-prefixed state keys, one process-wide cache for shared data, per-user artifacts in session state, and validation at the boundary.

**Section 1 — Page Map.**

| Page | Purpose | Widgets | State keys |
|---|---|---|---|
| Overview | Centre-wide headline metrics and the top stall | Metric row plus caption (read-only) | `entry-rerun-count` (debug probe) |
| Insights | Per-stall revenue and queue trends side by side | `st.selectbox` stall picker, two charts in `st.columns` | `insights-stall-select` |
| Predict | Train, read the test MAE, serve single and batch predictions | Train button, MAE metric, prediction form, batch button | `predict-model-bytes`, `predict-mae-sgd`, `predict-trained-at` |
| Upload | Validate and accept a new week of rows, with an audit note | `st.file_uploader`, validation feedback, notes form | `upload-log`, `upload-form-name` |

**Section 2 — State Inventory.**

| State need | Key name | Type and initial value | Written by | Read by |
|---|---|---|---|---|
| Fitted model artifact | `predict-model-bytes` | `bytes`, absent until first Train | Predict (Train button) | Predict (serving blocks) |
| Last training's test MAE | `predict-mae-sgd` | `float`, absent until first Train | Predict (Train button) | Predict (Evaluate metric) |
| Training timestamp | `predict-trained-at` | `pd.Timestamp`, absent until first Train | Predict (Train button) | Predict (provenance caption) |
| Validated upload log | `upload-log` | `list[dict]`, `[]` at session start | Upload (after validation) | Upload (log table) |
| Insights stall selection | `insights-stall-select` | `str`, first stall in sorted list | Insights (selectbox via key) | Insights (filtering) |
| Rerun counter (debug) | `entry-rerun-count` | `int`, 0 via `setdefault` on first rerun | Entry script | Entry script (sidebar caption) |

**Section 3 — Cache Plan.**

| Function | Decorator | Arguments hashed | Policy | Why |
|---|---|---|---|---|
| `load_centre_data()` | `@st.cache_data` | none (no arguments) | `ttl=3600`, `show_spinner="Loading centre data…"` | Shared read-only data for all sessions; TTL matches the weekly refresh |
| `stall_metrics(df, stall)` | `@st.cache_data` | `df`, `stall` | `ttl=3600` | One entry per stall; revisits instant, and the small frame hash is cheap |
| `fit_regressor(df)` | Not cached here — training stays behind the Predict page's button, so the artifact lives in `st.session_state["predict-model-bytes"]`; if automated, `@st.cache_resource` | `df` (if cached) | `show_spinner="Training regressor…"` | Button-driven training is a user event; session state is its honest home |
| `parse_upload(file)` | `@st.cache_data` | the uploaded file's content | no TTL; `max_entries=20` | Copies are safe, but upload contents are per-user; the acceptance log belongs in session state |

**Section 4 — Risk and Validation.**

| Risk | Where it bites | Guard |
|---|---|---|
| Missing columns in the uploaded CSV | Upload, after parse | `REQUIRED_COLUMNS - set(df.columns)`; `st.error` naming them, then `st.stop()` |
| Oversized upload (50 MB) | Upload, before parsing | `if file.size > 5_000_000:` reject with `st.error` stating size versus the 5 MB limit |
| Absurd values passing parse | Upload, after the column check | `pd.to_numeric(df["covers"], errors="raise")` casting, then range checks with named `st.error` messages |
| Retraining on stale data | Predict, after an upload | Render `predict-trained-at` under the MAE; `st.warning` when the latest upload postdates the last training |
| Per-user data entering a shared cache | Predict and Upload | Never cache upload contents, model bytes, or review notes; audit the decorators each review |
| Secret committed to git | Repo level | `.gitignore` lists `.streamlit/secrets.toml`; secrets only via the platform's secret store; committed values rotated immediately |

**Section 5 — Deployment Checklist.**

| Check | Done looks like | Done |
|---|---|---|
| Pinned dependencies | `requirements.txt` pins exact versions (`streamlit==1.41.1`, `pandas==2.2.3`, `scikit-learn==1.6.0`, `joblib==1.4.2`, `altair==5.5.0`) | ______ |
| Secrets in the cloud store | Gate password in Community Cloud's Secrets UI; `secrets.toml` absent from git; `st.secrets` reads both stores | ______ |
| Repo hygiene | `.gitignore` covers `secrets.toml`, `.venv/`, `__pycache__/`; a fresh clone contains everything except secrets | ______ |
| Upload ceiling | `maxUploadSize` set in `config.toml`, and the app's own 5 MB check enforces the stricter limit with a friendly message | ______ |
| Viewer gate | The gate runs in the entry script before `pg.run()`, so no page renders without it | ______ |
| Friendly failures | Expected problems produce `st.error` with a named cause; unexpected ones reach `st.exception`; no path leaks | ______ |
| Fresh-clone run | Clone, create the venv, `pip install -r requirements.txt`, `streamlit run app.py` — the dashboard renders first try | ______ |

## Certification Quiz — Key

**1. What a widget call does — (B).** It draws the control in the browser and returns its current value to your script; that render-plus-return duality is Streamlit's core trick.

**2. Partial reruns — False.** The entire script re-executes from the first line on every interaction; what makes reruns cheap is caching, not partial execution.

**3. Module-level variable in an imported module — (C).** It is created once per process and silently shared by all users, unlike top-level variables in `app.py`, which are recreated each rerun.

**4. `python app.py` serves the app — False.** It executes the file once and exits; only `streamlit run app.py` starts the server that watches, reruns, and serves the page.

**5. Why the buggy counter reads 1 — (B).** The local `count` is rebuilt from 0 on every rerun, so the increment never accumulates; the button returns `True` on the click rerun, which is why the display shows 1.

**6. Where widget-backed keys may be written — (B).** Only before the widget is instantiated or inside a callback; writing after instantiation raises `StreamlitAPIException`.

**7. Decorator for a shared fitted model — (B).** A fitted model is a shared singleton resource, expensive to create and safe to reuse — the definition of `cache_resource`; `cache_data` would copy it per argument set.

**8. In-place mutation of a `cache_resource` return — (C).** The same object goes to every caller, so the change applies for all sessions until restart; the fix is `.copy()` first.

**9. `st.columns([2, 1])` behavior — True.** Widths are proportional, and on narrow viewports columns reflow to stack vertically in order.

**10. What `event.selection.rows` contains — (B).** Integer positions into the original DataFrame, stable across browser-side sorting, retrieved with `.iloc`.

**11. `st.table` for 100,000 rows — False.** It renders every row as static page content; the virtualized `st.dataframe` grid draws only visible rows and scales.

**12. Encoding type codes — (B).** Week labels are ordinal (`:O`), revenue quantitative (`:Q`), stall names nominal (`:N`); declaring types stops week-order scrambling.

**13. Matplotlib figure in `cache_resource` — False.** A cached `Figure` accumulates artists across reruns — lines pile on lines — so build it fresh per rerun.

**14. What executes on a multipage interaction — (B).** The entry script runs on every rerun, then the selected page; other pages stay dormant.

**15. Where shared logic lives — (B).** In `utils/`; importing one page from another executes that page top to bottom, and copying the loader breaks cache sharing.

**16. Widget that may never sit in a form — (C).** `st.button` sends its own click event (`st.download_button` likewise); value-storing widgets all work inside forms.

**17. Where the trained model lives — (B).** The Train event stores joblib-serialized bytes in `st.session_state["model_bytes"]`; each serving rerun deserializes them — mirroring the production write-artifact/read-artifact pattern.

**18. New rerun per streamed token — False.** `st.write_stream` streams within a single rerun; a slow model delays that rerun but does not multiply reruns.

**19. AppTest slider sequence — (A).** Build from file, run, set the value and run again, then assert; AppTest exists precisely for logic tests without a browser.

**20. Response to a committed secret — (B).** Git history keeps the file retrievable, so deletion is not revocation: rotate the key and use the secret store only.

## Main Book Self-Check — Answer Key

Answers are keyed by chapter and question number; each question is restated in the bold lead.

### Chapter 1 — Why Streamlit Exists

1. **Script vs web app vs Streamlit app.** A script runs top to bottom; a web app is an interactive browser program. A Streamlit app is the script itself rendered as page elements, re-executed per interaction.
2. **Three good fits, two poor fits.** Good: dashboard, model demo, upload-review tool. Poor: a REST API (no endpoints) and a pixel-perfect multi-tenant product (container layout, not coordinates).
3. **The boilerplate tax.** Routes, templates, JavaScript, and API glue to pandas that Flask projects must build and keep in sync. Streamlit removes all four.
4. **Why Jupyter is poor for sharing.** Kernel state depends on cell order, so the file cannot reproduce the screen. A controlled tool needs one deterministic code path.
5. **When the user picks another stall.** Streamlit reruns the script with the new selectbox value, filters the DataFrame, and streams the replacement chart and metric.

### Chapter 2 — The Rerun Execution Model

1. **Define a rerun; three triggers.** One complete top-to-bottom execution of the app script, started by Streamlit on the server. Triggers: a widget change, a button click, an explicit `st.rerun()`.
2. **Why step 5 skips the CSV.** It calls `load_sales()`, wrapped in `@st.cache_data(ttl=3600)`; the first run stored the frame, so later reruns get the cached result.
3. **Uploaded contents in a global.** In `app.py` the assignment re-executes every rerun, holding nothing between interactions. In an imported module it is created once per process, so a second tab sees the first user's file.
4. **Scope of `st.rerun()` and `@st.fragment`.** `st.rerun()` restarts the current session only. `@st.fragment` narrows reruns to the fragment itself.
5. **The six-item checklist.** Safe to run twice; expensive steps cached; surviving values in session state; no mutable module-level data; stable widget keys; spinners over freezes. Item 2 is Chapter 5's topic.
6. **Triggers again, per the checklist.** Widget changes, button clicks, and `st.rerun()` — each starts one full rerun in that session's thread.
7. **Who owns what.** Locals live one rerun; session state lives per tab; caches live per process. Choose deliberately.
8. **Why the counter lies.** Bare module variables are reborn each rerun; only session state accumulates across interactions.
9. **Fragment behavior.** Interactions inside `@st.fragment` rerun just that fragment, a targeted escape from full-rerun cost.
10. **Chapter 5's deep dive.** Caching every expensive step — loaders, queries, models — is what Chapter 5 resolves in depth.

### Chapter 3 — Your First Data App

1. **The four setup commands.** `python3.12 -m venv .venv` creates the environment; `source .venv/bin/activate` puts it on PATH; `pip install streamlit pandas` installs into it; `streamlit run app.py` starts the server. Activation is the per-terminal step.
2. **Why `python app.py` fails.** It executes the file once and exits; no server starts, so no page, no widgets, no reruns.
3. **Bottom-up traceback reading.** The last line names the error; the frames above walk the call chain; the first frame in your own file is the fix site. For the missing CSV, that frame is the `pd.read_csv` line.
4. **`st.title`, `st.header`, `st.write` on a DataFrame.** The first two draw headings; `st.write` is the universal printer — given a DataFrame it renders the interactive grid.
5. **Saving with the tab open.** The save triggers a rerun; the page updates within about two seconds, and *Always rerun* makes every later save refresh automatically.

### Chapter 4 — Widgets, Session State, and Callbacks

1. **The three tools.** Keys pin identity and auto-store values in session state; `st.session_state` survives reruns per user; callbacks run before rendering in the triggered rerun.
2. **Why the wrong counter reads 1.** Click rerun: local 0, button `True`, display 1. Next rerun: the assignment rebuilds `count` from zero, erasing all memory.
3. **Why the callback writes the key.** A post-slider write raises `StreamlitAPIException`; the callback runs before the widget line, the one reliable window.
4. **Three commit-on-release widgets.** `text_input` (Enter/blur), `number_input` (steps/Enter/blur), `select_slider` (release) — they rerun only on commit.
5. **Session state on refresh.** A refresh ends the session and clears it; long-lived values belong in a file, database, or cache.

### Chapter 5 — Caching: st.cache_data and st.cache_resource

1. **What the decorators cache.** `cache_data` memoizes data-returning functions and hands out copies; `cache_resource` memoizes singletons (models, connections) and shares the same object.
2. **Entries after five stalls.** Each distinct argument set gets its own entry: exactly five `stall_summary` entries, each computed once.
3. **Why editing invalidates.** The cache key includes the function's code, so an edit makes a new key; old results would be wrong results.
4. **The mutation trap.** `inplace=True` on a `cache_resource` return edits the one shared object for every session until restart. Fix: `.copy()` first.
5. **Policy parameters.** Thousands of argument combinations call for `max_entries`; hourly-refreshing sources call for `ttl=3600`.

### Chapter 6 — Layout, Sidebar, and Visual Structure

1. **The five containers.** Sidebar (controls panel), columns (side-by-side), container (invisible grouping), expander (click-to-reveal), tabs (one panel of several).
2. **Why everything reads `filtered`.** Single derivation: the frame is computed once and every element renders it, so the page cannot contradict itself.
3. **`st.columns([2, 1])` responsive.** Two-thirds / one-thirds on desktop; the containers stack vertically at phone width.
4. **Keys under rearrangement.** Identity comes from label and key; rearranging moves code, and a key pins identity to a name you control.
5. **Notes and raw rows.** Methodology notes in an expander; raw rows in an `st.dataframe` inside it, or a dedicated tab.

### Chapter 7 — Showing Data: Tables, Metrics, and DataFrames

1. **Three table differences.** `st.table` renders all rows statically; `st.dataframe` is virtualized, sortable, searchable; only the grid supports `column_config` and selection. Static suits short tables; the grid suits working data.
2. **`event.selection.rows` after sorting.** Integer positions into the original frame, stable across sorting; retrieve with `df.iloc[picked[0]]`.
3. **The currency config entry.** `NumberColumn("Revenue", format="SGD %.2f")` — the column stays numeric (data); the prefix and decimals are display.
4. **Why 100 MB stays slow.** Every rerun serializes the whole frame to the browser before rendering. Fix: aggregate or preview; downcast and restrict columns.
5. **`delta_color` values.** `"inverse"` flips green/red for metrics where falling is good; `"off"` removes the color signal when it would mislead.

### Chapter 8 — Charts and Visualization

1. **What an encoding binds.** A column to a visual channel; codes: `week:O`, `revenue_sgd:Q`, `stall:N` — declared types stop week-order scrambling.
2. **The quick-path splitter.** `color="stall"` splits one series into per-stall colored lines and draws a legend.
3. **Box-select renderer.** Plotly Express via `st.plotly_chart` — richest built-in interaction, all client-side; `pip install plotly` is the only cost.
4. **Matplotlib figures and caching.** A reused `Figure` accumulates artists and freezes stale data; build it fresh per rerun.
5. **Layer, view, deck.** `pdk.Layer` (geometry and colors), `pdk.ViewState` (camera), `pdk.Deck` (combines them for `st.pydeck_chart`).

### Chapter 9 — Multipage Apps and Project Architecture

1. **What executes on a Trends interaction.** The entry script, then the Trends function — nothing else; only the selected page runs per rerun.
2. **What `st.navigation` adds.** Explicit metadata (titles, icons, URL paths) and conditional pages built per rerun.
3. **Where configs live.** Both in `.streamlit/`; `config.toml` is committed, `secrets.toml` never is.
4. **Why page-to-page imports break.** Page files are scripts; importing one executes it top to bottom. Shared code belongs in `utils/`.
5. **Two pages, one state key.** They overwrite each other and choices seem to reset; prefix keys with the owning page.

### Chapter 10 — Forms, Validation, and File Uploads

1. **What `st.form` changes.** Widgets inside stop triggering reruns until `st.form_submit_button` submits all values in one rerun — and that button only works inside its form.
2. **Check ordering.** Presence, then type and size, then structure, then content ranges — cheapest first, with `st.error` and `st.stop()`.
3. **Least trustworthy attributes.** `.type` and `.name`, both client-supplied; validate by parsing and checking columns and ranges server-side.
4. **Why saves sit behind the submit flag.** The body runs every rerun; the flag is `True` once per submission, making saves event-scoped.
5. **Live slider inside a form.** It will not rerun — forms are for composing; live widgets belong outside.

### Chapter 11 — Machine Learning Workflows

1. **Four stages, four mechanisms.** Loading: `cache_data`; training: a Train button (or `cache_resource` once per server); holding: session state or resource cache; serving: an ordinary rerun calling `model.predict`.
2. **Why not `cache_data` for models.** It copies per argument set — wasteful for a singleton like a model; use `cache_resource` or session state.
3. **What `model_bytes` is.** Joblib-serialized estimator bytes from a `BytesIO`; serving calls `joblib.load` — the round-trip a real artifact store performs.
4. **"92 percent accurate."** MAE is an SGD-sized average error, not a percentage; the honest claim is "typical misses of about 8 SGD on unseen weeks."
5. **Pipelines and the contract.** Serve a fitted `Pipeline` when training transforms inputs; batch and single inference must share exact training feature names in order.

### Chapter 12 — Chatbots and LLM Apps

1. **What the primitives return.** `chat_input` returns the string on its Enter rerun, `None` otherwise; `chat_message` is a display container; `write_stream` renders chunks and returns the full text.
2. **History and appending.** `st.session_state["messages"]`; append each turn exactly once at submission, and never mutate while rendering.
3. **Unmatched questions.** They reach the fallback answer stating what the assistant can do — essential for trust.
4. **Three guardrails.** Length cap (bounds cost), rate limit (stops runaway spend), AI-generated disclaimer (users must know models err).
5. **Key handling and the swap.** Keys come from `os.environ` or `st.secrets`; swapping the mock for a provider changes only the answer-engine function.

### Chapter 13 — Debugging, Testing, and Performance

1. **Which frame is the bug.** The first frame in your own file; answer "which rerun?" first, reproducing the interaction before reading.
2. **`st.error` vs `st.exception` vs logging.** Expected failures get `st.error`; unexpected ones get `st.exception`; runs you cannot reproduce get logging.
3. **AppTest slider steps.** `AppTest.from_file`, `at.run()`, `at.slider[0].set_value(1000).run()`, then assert on `at.metric`.
4. **What `at.exception` collects.** Any exception the run produced; start tests with `assert not at.exception`.
5. **Chronic slowness.** Cache misses and uncached body compute — fix with caching; page-switch slowness adds entry-script overhead.

### Chapter 14 — Deployment and Security

1. **The three attachments.** Code, dependencies, secrets — from repo and `requirements.txt` plus the Secrets UI on Community Cloud; baked image plus runtime injection on Docker.
2. **`0.0.0.0` and `EXPOSE`.** Containers must listen on all interfaces or port mapping fails; `EXPOSE` only documents the port.
3. **The committed secret.** Git history keeps it retrievable; rotate at the provider and use only the secret store thereafter.
4. **The OIDC flow.** `st.login` redirects via the provider, authenticates there, and returns verified claims into `st.user`; the app never stores passwords.
5. **Securing the internal dashboard.** Secrets, inputs, access, transport, failures rows apply; password gate for casual use, OIDC when identity matters.
