# Trainer Guide — Streamlit Mastery Workshop

*Streamlit Mastery: From First Script to Production Data App · Draft Edition · Prepared by Sean Wong, ACTA-certified Technical Trainer*

## About This Workshop

This guide gives facilitators everything needed to deliver the two-day Streamlit Mastery workshop and to hand learners smoothly into the six-week cohort that follows. The course turns working Python scripts into production data apps: interactive, shareable tools that survive contact with real users. Every demo, lab, and example draws on one shared dataset — five hawker stalls tracked over twelve weeks (illustrative sample data) — so learners meet the same table in the book, the tutorials, the labs, and the live demos. One through-line keeps the room oriented from the first slide to the last deploy: script becomes app, app becomes product.

The audience is working adults who already write basic Python: data analysts, software engineers, QA and security teams, and technical leads evaluating AI-native tooling for their organisations. No web-development background is assumed or required, which is precisely the point of Streamlit. Learners arrive with Python 3.12 and the pinned package set installed (the Student Guide preparation checklist covers this) and leave with a tested, secured app and a plan to deploy it. Mixed-skill rooms are normal and welcome: seat stronger and newer learners in pairs so the labs become peer-teaching moments.

By the end of the workshop, a learner can demonstrably do six things:

1. Build and run a Streamlit app locally from a single Python script (evidence: Labs W1 and W2 running on port 8501).
2. Explain the rerun execution model and correctly predict what re-executes after any widget interaction (evidence: the rerun-tracing exercise in Lab W2).
3. Manage state across interactions using widget keys, `st.session_state`, and callbacks (evidence: the counter and cart exercises in Lab W3).
4. Apply `st.cache_data` and `st.cache_resource` with a justified TTL and explain why a cache misses (evidence: before/after timings in Lab W4).
5. Assemble a multipage app with sidebar navigation, data tables, metrics, and charts built on the hawker dataset (illustrative sample data) (evidence: Labs W5 through W7).
6. Ship a secured app: secrets read through `st.secrets`, one AppTest smoke test, and a completed deployment checklist (evidence: the capstone rubric in Module 8).

> **Facilitator Cue — Open with the dataset, not the slides.** Show hawker_sales.csv (illustrative sample data) in a spreadsheet before the first slide and ask: "How would you turn this into something a stall owner opens on a phone?" Every module answers part of that question, and you can return to it at each lab cue to keep the course concrete.

## Formats

The two-day workshop is the primary format: eight facilitated modules, ten lab cues, and a capstone, delivered from 09:00 to 17:00 across two consecutive days. The same eight modules map onto a six-week self-paced cohort for learners who cannot block two full days, or for organisations that prefer a weekly cadence with homework between sessions. In Singapore, this second format suits working adults pursuing SkillsFuture-style self-paced upskilling around a full-time job, where learning happens in evenings and at weekends rather than in a training room. Both formats use identical materials; only pacing and facilitation intensity differ.

| Cohort week | Tutorial parts | Book chapters | Labs | Workshop modules |
|---|---|---|---|---|
| Week 1 | part-00-introduction, part-01-your-first-app | Chapters 1–3 | W1, W2 | Modules 1–2 |
| Week 2 | part-02-widgets-and-state | Chapter 4 | W3 | Module 3 |
| Week 3 | part-03-caching, part-04-layout | Chapters 5–6 | W4, W5 | Modules 4–5 |
| Week 4 | part-05-data-and-charts, part-06-multipage-apps | Chapters 7–9 | W6, W7 | Modules 5–6 |
| Week 5 | part-07-forms-and-uploads, part-08-machine-learning | Chapters 10–11 | W8, W9 | Modules 6–7 |
| Week 6 | part-09-chatbots, part-10-deployment | Chapters 12–14 | W10, capstone | Modules 7–8 |

Two hybrid patterns work well in practice. First, run the two-day workshop as weeks one and two of a cohort, then continue with the remaining depth in weekly evening sessions; this front-loads momentum while the cohort provides follow-through. Second, run the workshop standalone and grant cohort credit for it: workshop attendees skip cohort weeks one and two and join the live cohort at week three, where the pace slows and the capstone gets a proper rework pass. In both patterns the checkpoint quizzes (see Assessment and Rubrics) remain the objective evidence that the learning actually transferred.

## Two-Day Timetable

Both days run 09:00–17:00 with a 60-minute lunch and two 15-minute breaks. Timings assume 12 to 18 learners with one trainer and one roaming helper; scale lab blocks up by ten percent for larger rooms and down for experienced audiences. The lab column names the exact moment to say "open the workbook at Lab W3 now" — the Companion Workbook carries the full task text and verification checkpoints, so the slide deck only needs the cue, not the instructions.

### Day 1 — Foundations, State, and Data

| Time | Module | Activity | Lab cue |
|---|---|---|---|
| 09:00–09:30 | Opening | Welcome, outcomes, setup verification: venv active, `streamlit --version`, port 8501 free | Prep check |
| 09:30–10:30 | Module 1 — Why Streamlit Exists | Position talk, notebook-to-app comparison, portal live demo | — |
| 10:30–10:45 | Break | — | — |
| 10:45–12:00 | Module 2 — Rerun Model and First App | Demo A, build the first app, read a traceback together | Labs W1, W2 |
| 12:00–13:00 | Lunch | — | — |
| 13:00–14:15 | Module 3 — Widgets, State, Callbacks | Widget catalogue, button-reset demo, callback walkthrough | Lab W3 |
| 14:15–15:30 | Module 4 — Caching | Demo B before/after timings, cache decision rules | Lab W4 |
| 15:30–15:45 | Break | — | — |
| 15:45–17:00 | Module 5 — Layout, Data, Charts | Metric row anatomy, `st.table` vs `st.dataframe`, Altair build | Labs W5, W6 |
| 17:00 | Close | Assign Checkpoint Quiz 1 as overnight homework | — |

### Day 2 — Architecture, Intelligence, Shipping

| Time | Module | Activity | Lab cue |
|---|---|---|---|
| 09:00–09:15 | Recap | Quiz 1 debrief using the answer rationales, open questions | — |
| 09:15–10:30 | Module 6 — Multipage, Forms, Uploads | `st.Page`/`st.navigation` refactor, form batching, uploader | Labs W7, W8 |
| 10:30–10:45 | Break | — | — |
| 10:45–12:00 | Module 7a — ML Workflows | Train/serve split, cached model with `st.cache_resource` | Lab W9 |
| 12:00–13:00 | Lunch | — | — |
| 13:00–14:00 | Module 7b — Chatbots | Demo C mock assistant, history in session state | Lab W10 |
| 14:00–15:00 | Module 8 — Debug, Test, Perform | Tracebacks, AppTest smoke test, profiling a slow rerun | Quiz 2 |
| 15:00–15:15 | Break | — | — |
| 15:15–16:30 | Capstone — Deploy and Secure | Deployment walkthrough, secrets, capstone build and peer review | Capstone |
| 16:30–17:00 | Close | Rubric walkthrough, Quizzes 3–4 scheduled for cohort weeks, action plans | — |

> **Facilitator Cue — Protect the lab blocks.** If a module runs long, cut talking points before cutting labs, because the labs are where the six outcomes are evidenced. Keep a whiteboard "parking lot" for deep questions and clear it during the first break of the next day; nothing kills a timetable faster than a forty-minute aside about reverse proxies at 11:00 on Day 1.

## Room and Logistics Checklist

Run this checklist the afternoon before Day 1 and again at 08:30 on the morning itself; each item takes minutes now and saves a crowd-losing ten minutes later. The workshop runs entirely on learner laptops, so do not plan around a single training machine, and do not assume the venue network will cooperate without proof.

**Venue.** Projector or large screen at 1080p, readable from the back row. Whiteboard or flipchart for the rerun diagram you will draw repeatedly. Seating in pairs for peer debugging. Power strips within reach of every table.

**Network.** Wi-Fi that allows PyPI downloads and plain localhost traffic. A phone-hotspot fallback tested with one real download. Confirm that learners can open http://localhost:8501 in their browser without a captive portal interfering.

**Software per laptop.** Python 3.12 (`python3.12 --version` prints 3.12.x). A project virtual environment with the pinned packages installed: `streamlit~=1.41.0`, pandas, altair, plotly, scikit-learn, matplotlib. An editor — VS Code recommended — and a current Chrome, Edge, or Firefox.

**Materials.** Offline copies of hawker_sales.csv (illustrative sample data) on a shared drive in case the network fails. Printed Student Guides, one per learner. Printed troubleshooting matrix, one per table. One spare laptop with the full environment ready for a stranded learner. A visible timer for time boxes.

**Final sweep.** Run Demo A, Demo B, and Demo C end-to-end on the projector laptop the evening before. Confirm port 8501 is free (close any stray Streamlit from rehearsal). If you plan to use the portal's offline live demo, load it once without the network to confirm it truly runs client-side.

## Module Facilitation Notes

The eight modules cover the fourteen book chapters in delivery order. Each note gives the goal, the talking points that carry the module, the demo cue to fire at the right moment, a watch-list of misconceptions to intercept early, and the time box. Misconception identifiers (M1–M6) refer to the Misconception Remediation Table later in this guide, so you can correct with consistent language across the room. Keep every correction to two sentences, then return the floor to the lab.

### Module 1 — Why Streamlit Exists (Chapter 1) · 60 minutes

**Goal.** Learners state the problem Streamlit removes — the web-stack tax on data work — and place Streamlit against Flask, Django, Jupyter, Gradio, and Power BI without exaggerating or overselling it.

**Key talking points.** The mental model "script becomes app": a Python script read top-to-bottom is already a program, and Streamlit adds the browser, widgets, and session handling around it. Where notebooks stop: brilliant for exploration, weak for sharing, because they lack clean widgets, per-user state, and a one-command run. Where BI dashboards stop: excellent at aggregation, limited when the logic is bespoke Python such as scoring, simulation, or ML inference. When not to use Streamlit: multi-user CRUD systems and pixel-perfect marketing sites want a conventional web stack.

**Demo cue.** Open the portal's Live Demo, select the hello sample, move the widget, and point out that nobody wrote HTML, CSS, JavaScript, or a route to make that happen.

**Misconception watch-list.** "Streamlit is only for dashboards" — it is a general data-app framework, including ML tools and chat interfaces. "I need HTML and JavaScript first" — a pure Python script renders a working app. "Jupyter is the same thing with extra steps" — notebooks have no per-user rerun semantics and no widget state contract.

**Time box.** 20 minutes talk, 15 minutes positioning discussion, 15 minutes portal sample, 10 minutes questions.

### Module 2 — The Rerun Model and Your First App (Chapters 2–3) · 75 minutes

**Goal.** Learners predict exactly what re-executes on any interaction, run their first app locally, and read a browser traceback without panic.

**Key talking points.** Every interaction re-runs the whole script top to bottom, and widget calls simply return their current values. Pure-script discipline: keep module-level work cheap, because it repeats on every rerun. `st.rerun` and its scope: it stops the current run and starts a fresh one, making it a control-flow tool rather than a loop. The dev loop is edit, save, see — there is no build step, and errors appear as tracebacks in the browser with your script's own line numbers.

**Demo cue.** Fire Demo A now; have learners call out each printed timestamp line from the trainer terminal as the room touches widgets.

**Misconception watch-list.** Partial rerun (M1). "My variables survive between reruns" — module-level names are re-created on every run; only session state persists. "The browser page reloads on interaction" — Streamlit patches the page over a websocket; there is no reload and no scroll jump.

**Time box.** 20 minutes talk with Demo A, 30 minutes Labs W1–W2, 15 minutes debriefing the rerun traces, 10 minutes questions.

### Module 3 — Widgets, Session State, and Callbacks (Chapter 4) · 75 minutes

**Goal.** Learners manage values across interactions with widget keys, `st.session_state`, and callbacks, and can fix the classic "button resets" bug on sight.

**Key talking points.** A widget call returns its current value, and a `key` connects the widget to a named slot in `st.session_state`. Session state is a per-session dictionary: read it and write it freely, but never write a widget-backed key twice with a different value, or Streamlit raises a duplicate-key error. Buttons are transient: `st.button` returns True only for the run the click caused, so anything a click must change belongs inside the if-block or a callback. Callbacks (`on_click`, `on_change`) run before the next rerun, which makes them the right place to update state deliberately.

**Demo cue.** Use the portal's session-state sample: click the counter button five times and narrate why the count survives while a plain local variable would not.

**Misconception watch-list.** The button stays True (M2). "Keys are optional decoration" — keys are the state contract; without them, widget identity follows widget position and breaks on reorder. "Session state is shared across users" (M3) — it is strictly per browser session.

**Time box.** 20 minutes talk, 35 minutes Lab W3, 20 minutes debrief.

### Module 4 — Caching: st.cache_data and st.cache_resource (Chapter 5) · 75 minutes

**Goal.** Learners choose correctly between `st.cache_data` and `st.cache_resource`, apply a TTL (time to live), and explain why a cache misses.

**Key talking points.** Memoization means same arguments, same stored result; Streamlit fingerprints arguments by value, so they must be hashable or otherwise stable. `st.cache_data` is for data — DataFrames, strings, numbers — and every hit returns a fresh copy, so callers cannot poison the cache by mutation. `st.cache_resource` is for singletons such as models and database connections: every session shares one object, and casual mutation becomes everyone's problem. A TTL bounds staleness, `show_spinner` keeps users informed, and first calls always pay full price.

**Demo cue.** Demo B — collect predicted timings from the room before each run, then compare them with the printed `elapsed` numbers.

**Misconception watch-list.** "I can edit the cached DataFrame in place and the cache keeps my edits" — cache_data returns copies, so edits vanish, which is the safety feature working (M5). "Caching makes everything instant" — the first call pays; reruns are what get fast. "Put everything in cache_resource" — shared mutable objects leak between sessions; reserve it for true singletons.

**Time box.** 20 minutes talk with Demo B, 35 minutes Lab W4, 20 minutes debrief.

### Module 5 — Layout, Data, and Charts (Chapters 6–8) · 75 minutes

**Goal.** Learners compose sidebar-plus-columns layouts, choose the right data renderer, and build Altair and Plotly charts from the hawker dataset (illustrative sample data).

**Key talking points.** `st.sidebar`, `st.columns`, `st.container`, `st.expander`, and `st.tabs` exist because structure communicates priority, not decoration. The metric row anatomy: `st.metric(label, value, delta)` is the dashboard headline. `st.table` renders everything statically, while `st.dataframe` is interactive and scrollable, and `column_config` controls formatting per column. DataFrames render through Apache Arrow, so column dtypes must be consistent — mixed types break rendering. Altair binds data columns to visual properties through encoding channels; Plotly wins when zoom and pan matter; matplotlib serves static, publication-style figures.

**Demo cue.** Use the portal's charts sample, then swap `st.table` to `st.dataframe` live on the projector and show `column_config` formatting the revenue column as Singapore dollars.

**Misconception watch-list.** "`st.dataframe` is broken — my column shows wrong values" — that is Arrow conversion of mixed dtypes; coerce with `pd.to_numeric` or `astype` first. "More charts per screen means a better dashboard" — layout is prioritisation; one question per screen. "delta must be numeric" — `st.metric` accepts a string delta too.

**Time box.** 20 minutes talk, 40 minutes Labs W5–W6, 15 minutes show-and-tell of two layouts.

### Module 6 — Multipage Apps, Forms, and Uploads (Chapters 9–10) · 75 minutes

**Goal.** Learners restructure a single-file app into multipage navigation, batch inputs in a form, and validate file uploads safely.

**Key talking points.** The current API is `st.Page` plus `st.navigation`; the `pages/` directory remains as the simpler legacy route. Shared code belongs in an importable module, never copy-pasted between pages. `st.form` holds widget edits and applies them together on `st.form_submit_button` — one rerun instead of one per widget. `st.file_uploader` restricts files by MIME type, and the returned `UploadedFile` is an in-memory BytesIO whose read cursor needs `seek(0)` before any re-read. Feedback lives in the app itself: `st.error`, `st.warning`, `st.success`, and `st.toast`.

**Demo cue.** Refactor the Lab W6 app into two pages live (overview and stall drill-down), or use the portal's layout sample if the room is behind schedule.

**Misconception watch-list.** "Each page needs its own app or process" — one app; navigation only switches entrypoints. "The selectbox inside the form already updated my chart" (M4) — form widgets wait for submit. "Uploaded files persist on the server forever" — they live in memory for the session; persistence is a deliberate write you must code.

**Time box.** 20 minutes talk, 40 minutes Labs W7–W8, 15 minutes debrief.

### Module 7 — Machine Learning Workflows and Chatbots (Chapters 11–12) · 105 minutes

**Goal.** Learners apply the train/serve split with a cached model, and build a chat interface with history, streaming, and a deterministic mock fallback.

**Key talking points.** Train offline or once at startup, never per page load, and cache the fitted model with `st.cache_resource`. Prediction UX: single inference for one stall, batch inference for the whole table — show both on the hawker data (illustrative sample data). `st.chat_message` and `st.chat_input` are the entire chat UI, and the transcript is a list you own in `st.session_state`. Streaming keeps perceived latency low; guardrails and cost awareness belong in the design, not the retrofit. A deterministic mock assistant makes chat labs runnable offline and assessable without any API key.

**Demo cue.** Demo C — ask the mock assistant one keyword question and one off-topic question, then open a second browser tab to prove sessions are separate.

**Misconception watch-list.** "The model retrains on every rerun" — cache it; retraining is a scheduled job, not a rerun task. "Chat history lives inside the model" — history is your session_state list; the model is stateless. "Teaching chat needs an API key" — the mock fallback needs none and keeps the room offline-safe.

**Time box.** 20 minutes talk, 40 minutes Lab W9, 20 minutes talk with Demo C, 25 minutes Lab W10.

### Module 8 — Debugging, Testing, Performance, and Deployment (Chapters 13–14) · 45 minutes plus capstone

**Goal.** Learners read tracebacks deliberately, write one AppTest smoke test, profile a slow rerun, and complete a secured deployment.

**Key talking points.** Traceback discipline: read the last line first, then walk up to the first frame that belongs to your script. AppTest (`streamlit.testing.v1`) runs the app script headlessly: set a widget, run, assert on the outputs. Profile before optimising: find the rerun's slow frames, then cache or remove them, because intuition about slowness is usually wrong. Deployment targets: Streamlit Community Cloud for zero-operations starts, Docker containers for controlled environments; secrets travel via `st.secrets` and `secrets.toml` — never in code, never in git.

**Demo cue.** Run a three-line AppTest smoke test in the terminal against the Lab W9 app and let the room watch it pass, then walk the deployment checklist against Streamlit Community Cloud.

**Misconception watch-list.** "Tests are for libraries, not apps" — AppTest exercises the app end to end, widgets included. "secrets.toml is fine to commit if the repo is private today" (M5 territory — never commit secrets; rotation after a leak is expensive). "It works on my laptop, so deployment is a formality" — missing secrets and environment differences cause most first-deploy failures.

**Time box.** 20 minutes talk, 15 minutes AppTest hands-on, 10 minutes profiling walkthrough; the 75-minute capstone block then applies all four rubric criteria at once.

## Demo Scripts

Rehearse each script once on the projector laptop before delivery. The timings printed in the expected outputs vary by machine, so quote them as magnitudes rather than gospel, and say so to the room. Every script is a complete runnable file — copy it into the labs folder with the virtual environment active. The console blocks show exactly what the trainer's terminal prints, so learners can verify against them line by line.

### Demo A — The Rerun Model, Live (Module 2, about 6 minutes)

Create `rerun_demo.py`:

```python
# rerun_demo.py
from datetime import datetime

import streamlit as st

st.title("The Rerun Model, Live")
st.write("Every interaction re-runs this whole script. Watch the trainer terminal.")

name = st.text_input("Your name", value="")
budget = st.slider("Lunch budget (SGD)", 3, 15, 8)

if name:
    st.write(f"Hello {name}, about S${budget} for lunch today.")

print(f"[{datetime.now():%H:%M:%S}] script executed top-to-bottom")
```

1. With the virtual environment active, run: `streamlit run rerun_demo.py`.
2. Expected terminal output on startup:

```text
  You can now view your Streamlit app in your browser.

  Local URL: http://localhost:8501
  Network URL: http://192.168.1.23:8501

[09:41:03] script executed top-to-bottom
```

3. In the browser, click the name field and type Sean. The terminal prints one new line, for example `[09:41:19] script executed top-to-bottom`.
4. Drag the lunch-budget slider. Another line prints, for example `[09:41:37] script executed top-to-bottom`.
5. Ask the room two questions: did the page reload? (No — Streamlit patched it over a websocket.) Did only "the slider's line" run? (No — the whole script.)
6. Point at the timestamps: each interaction is a fresh, complete execution, which is why module-level code must stay cheap.
7. Press Ctrl+C in the terminal to stop the app before moving to Lab W1.

> **Facilitator Cue — Narrate the terminal, not the slide.** The printed line is the proof. Keep pointing at it until someone asks "so everything runs every time?" — that question, asked by a learner, is the module's win.

### Demo B — Caching Before and After (Module 4, about 8 minutes)

Create `cache_demo.py`:

```python
# cache_demo.py
import time

import streamlit as st

st.title("Caching: Before and After")
mode = st.radio("Function style", ["No cache", "With st.cache_data"])
noise = st.slider("Nudge the app to trigger a rerun", 0, 10, 0)

LIMIT = 20_000_000


def heavy_sum(limit: int) -> int:
    total = 0
    for i in range(limit):
        total += i * i
    return total


@st.cache_data
def heavy_sum_cached(limit: int) -> int:
    return heavy_sum(limit)


start = time.perf_counter()
if mode == "No cache":
    result = heavy_sum(LIMIT)
else:
    result = heavy_sum_cached(LIMIT)
elapsed = time.perf_counter() - start

st.metric("Sum of squares", f"{result:,}")
st.metric("Elapsed", f"{elapsed:.3f} seconds")
print(f"mode={mode} noise={noise} elapsed={elapsed:.4f}s")
```

1. Run: `streamlit run cache_demo.py`.
2. Ask the room to predict the elapsed time for an uncached 20-million-iteration loop; write the guesses on the whiteboard.
3. Select No cache. The app pauses roughly one to two seconds (a stand-in for a heavy query), then shows Sum of squares 2,666,666,466,666,670,000,000 and Elapsed near 1.4 s. The terminal prints `mode=No cache noise=0 elapsed=1.4127s`.
4. Switch the radio to With st.cache_data. First call is a cache miss, so the timing stays near the uncached figure, for example `elapsed=1.4019s`.
5. Nudge the noise slider. This triggers a rerun with identical arguments, so the cache hits: elapsed drops to fractions of a millisecond, for example `elapsed=0.0004s`. The metric value is unchanged because the function is deterministic.
6. Ask the room to explain the three printed numbers in their own words, then name the two decorators and when each applies: `st.cache_data` for data with copies on every hit, `st.cache_resource` for singletons such as models.
7. Optional flourish: change LIMIT to 5,000,000 and rerun — different arguments produce a different fingerprint, so the cache misses again.

Expected terminal sequence (timings vary by machine):

```text
mode=No cache noise=0 elapsed=1.4127s
mode=With st.cache_data noise=0 elapsed=1.4019s
mode=With st.cache_data noise=3 elapsed=0.0004s
```

> **Facilitator Cue — Collect predictions first.** Before each run, have the room call out an expected elapsed number. Predict-observe-explain beats watch-me-code every time, and wrong predictions make the cache-hit number unforgettable.

### Demo C — Mock Chat Assistant (Module 7b, about 7 minutes)

Create `chat_mock.py`:

```python
# chat_mock.py
import streamlit as st

st.title("Mock Hawker Assistant")
st.write("A deterministic assistant for offline chat-UX practice.")

REPLIES = {
    "rerun": "Streamlit re-runs your whole script top-to-bottom on every interaction.",
    "cache": "Use st.cache_data for data and st.cache_resource for models and connections.",
    "upload": "Use st.file_uploader; call seek(0) before re-reading an UploadedFile.",
}


def mock_reply(prompt: str) -> str:
    text = prompt.lower()
    for keyword, reply in REPLIES.items():
        if keyword in text:
            return reply
    return (
        "This mock assistant answers questions about reruns, caching, and uploads. "
        f"You asked: {prompt}"
    )


if "messages" not in st.session_state:
    st.session_state.messages = []

for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.write(message["content"])

if prompt := st.chat_input("Ask about reruns, caching, or uploads"):
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.write(prompt)
    reply = mock_reply(prompt)
    st.session_state.messages.append({"role": "assistant", "content": reply})
    with st.chat_message("assistant"):
        st.write(reply)
```

1. Run: `streamlit run chat_mock.py`.
2. Type "How does the rerun model work?" and press Enter. Expected assistant reply: "Streamlit re-runs your whole script top-to-bottom on every interaction."
3. Type "What about caching a model?" Expected assistant reply: "Use st.cache_data for data and st.cache_resource for models and connections."
4. Type "Recommend me a lunch stall." Expected assistant reply echoes the question with the fallback sentence: "This mock assistant answers questions about reruns, caching, and uploads. You asked: Recommend me a lunch stall."
5. Ask a question that already sits in the transcript, then let the app rerun around it: the full history survives, because the transcript lives in `st.session_state`.
6. Open a second browser tab side by side: its transcript is empty, because a new tab is a new session. This is misconception M3 corrected by observation rather than assertion.
7. Close with the design point: no API key, no network, deterministic replies — the same shape learners extend in Lab W10 with a real or mocked model behind `mock_reply`.

> **Facilitator Cue — Two tabs, two sessions.** Opening the second tab on the projector does more for the "state is shared" misconception than any slide. Do it slowly and let someone in the room explain why the transcripts differ.

## Misconception Remediation Table

Use consistent language across the room: each row pairs a common misconception with the words you will actually hear and a two-sentence correction script. Deliver the correction, confirm with one observation where possible, and return to the lab. Identifiers M1–M6 are referenced from the module watch-lists so corrections stay coherent across days and trainers.

| # | Misconception | What learners say | Correction script |
|---|---|---|---|
| M1 | Streamlit re-runs only the changed widget's code | "It only reruns the line with the slider." | "Watch the Demo A terminal: one printed line per interaction, timestamp changing. Streamlit re-executes the whole script top-to-bottom every time; widget calls just return current values." |
| M2 | A button's True value persists | "The button is still True, so my if-block keeps running." | "st.button is True only for the single run the click caused. Put the lasting effect inside the if-block or an on_click callback so state is written once, deliberately." |
| M3 | Session state is shared between users | "Everyone in this room can see my chat history." | "st.session_state is a dictionary per browser session — your tab, your copy. Open a second tab in Demo C and the transcript is empty." |
| M4 | Form widgets submit immediately | "The selectbox already updated my chart." | "Inside st.form nothing executes until st.form_submit_button is pressed. That batching is the point: one rerun instead of one per widget." |
| M5 | Cached values are live shared objects | "I edited the cached DataFrame and my edit stuck." | "With st.cache_data every hit returns a fresh copy, so in-place edits vanish — that is the protection working. True singletons like models belong in st.cache_resource." |
| M6 | Caching lasts forever | "It cached once, so it never recomputes." | "Entries recompute when arguments change or the TTL expires, and eviction can drop them under pressure. Set ttl to match how stale your data may be." |

## Troubleshooting Matrix

The eight failures below account for most lost lab minutes in delivered runs of this workshop. Print one copy per table so learners self-serve before raising a hand, and add your own venue-specific rows (proxy settings, antivirus) after the first local delivery. Read the symptom column aloud when helping: matching the symptom to a row is itself a debugging habit worth teaching.

| Symptom | Likely cause | Fix |
|---|---|---|
| `Port 8501 is already in use` on startup | A previous Streamlit process still holds the port | Stop it (Ctrl+C in its terminal, or kill the process), or start on another port: `streamlit run app.py --server.port 8502` |
| `ModuleNotFoundError: No module named 'streamlit'` | Commands ran outside the virtual environment, or the install went to a different interpreter | Activate the venv, install with `python3.12 -m pip install ...`, and run with `python3.12 -m streamlit run app.py` so the interpreter and its packages match |
| Cache misses on every rerun, with the loading spinner each time | Arguments change on every call (timestamps, random values, freshly opened connections) or an unhashable object is passed | Pass stable, hashable values; move connections and models to `st.cache_resource`; verify the call's arguments are identical between reruns |
| Upload fails, or reading the file errors | Restricted `type=` list, the default 200 MB upload limit, or reading the `UploadedFile` twice without rewinding | Widen `type=`, raise the limit with the `server.maxUploadSize` config option, and call `file.seek(0)` before each re-read |
| `SyntaxError: invalid character '“' (U+201C)` | Smart quotes pasted from Word or a chat application | Retype the quoted code as plain text, or paste through a plain-text editor first; disable smart quotes in Word before copying code |
| `ArrowInvalid` or another pyarrow conversion error when rendering a DataFrame | Mixed or object dtypes in a column defeat Arrow serialization | Coerce columns before display: `pd.to_numeric(..., errors="coerce")`, `astype(str)`, or `fillna()`; render the cleaned frame |
| Reruns feel slow; the app freezes on each widget change | Heavy computation or data loading runs top-to-bottom on every rerun | Wrap loading and compute in `st.cache_data`, keep module-level code cheap, and profile to find the slow frames before optimising |
| Deployed app crashes with a secrets error (`FileNotFoundError` mentioning `secrets.toml`) | Secrets were never configured for the deployed app | Add secrets in the hosting platform's app settings (or `.streamlit/secrets.toml` locally), read them only through `st.secrets`, and never commit real values to git |

> **Facilitator Cue — Timebox debugging out loud.** Announce "two minutes on this one" when a table hits a matrix row; if the problem survives two minutes, apply the fix for them and move the room on. Momentum beats heroics in a two-day format.

## Assessment and Rubrics

Checkpoint quizzes run four times, six questions each, mapped to module groups: Quiz 1 covers foundations, the rerun model, and state (Modules 1–3); Quiz 2 covers caching, layout, data, and charts (Modules 4–5); Quiz 3 covers architecture, forms, uploads, and ML (Modules 6–7a); Quiz 4 covers chatbots, quality, and shipping (Modules 7b–8). Quizzes are open-book and completed individually in about ten minutes; the pass mark is five of six. Every released answer includes a one-sentence rationale, so the quiz teaches while it scores. Learners who miss the mark revise the named chapters and retake a parallel form during cohort office hours — retakes are normal, not remedial. Quizzes 1 and 2 run inside the two-day workshop (Day 1 homework and Day 2 mid-afternoon); Quizzes 3 and 4 run in cohort weeks five and six.

The capstone closes the workshop: a small multipage app over the hawker dataset (illustrative sample data) with a cached data load, one metric row, one chart, a form or upload, one AppTest smoke test, and a completed deployment checklist. Score it against the four-criterion rubric below at three levels — Emerging, Proficient, Exemplary — for a maximum of twelve points. Passing requires Proficient or better on all four criteria; a single Emerging criterion triggers a targeted rework of that criterion only, reviewed within the following cohort week.

| Criterion | Emerging | Proficient | Exemplary |
|---|---|---|---|
| Functionality and rerun correctness | App runs, but common interactions error or results depend on stale values | All interactions rerun correctly; the main flow is free of stale-state bugs | Correct flow plus graceful handling of empty and edge inputs with clear feedback |
| State management | Values lost between interactions, or `st.session_state` misused | Widget keys and `st.session_state` used appropriately for every cross-interaction value | Callbacks used deliberately, and the learner can explain per-session isolation |
| Caching and performance | Heavy work re-executes on every rerun | `cache_data`/`cache_resource` applied to the right targets with a justified ttl | Includes measured before/after timings and mutation-safety notes |
| Security and deployment readiness | Secrets hardcoded, or the deployment checklist is incomplete | Secrets read via `st.secrets`; checklist passed; app reachable | Adds container or authentication considerations and a rollback note |

Score the capstone twice — once by you, once by the learner as a self-assessment with the same rubric — and discuss the deltas in the capstone debrief. The delta conversation reliably teaches more than the number, because it surfaces which criteria the learner could not yet see.

## After the Workshop

Within 48 hours, send each learner their rubric scores, the cohort start date, and the quiz schedule. Ask every learner to submit the Personal Action Plan page from the Student Guide; the written commitment to build one real app within 30 days is the single best predictor of follow-through you can collect without a survey. Schedule two office-hour slots per cohort week and keep a shared channel open for traceback screenshots — in practice, most post-workshop failures are troubleshooting-matrix rows, so answering them publicly teaches the whole cohort.

Cohort pacing then takes over. Two-day attendees join the running cohort at week three, where the pace slows and depth rises: Labs W7 through W10 get their full time boxes, Quizzes 3 and 4 anchor the book chapters the workshop compressed, and the capstone receives a rework pass under rubric scrutiny. Completion evidence for the whole programme is unambiguous: Labs W1–W10 submitted, all four checkpoint quizzes passed at five of six or better, and a capstone scored Proficient or above on every rubric criterion. Trainers running the cohort-only format should reuse the module notes as weekly session plans — one module per session, with the demo scripts delivered verbatim and the remaining labs assigned as homework between sessions.
