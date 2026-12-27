# Student Guide — Streamlit Mastery

*Streamlit Mastery: From First Script to Production Data App · Draft Edition*

## Welcome and How to Use This Guide

Welcome to Streamlit Mastery. Over six weeks (or two intensive days), you will turn plain Python scripts into production data apps: interactive tools that colleagues can open in a browser, feed data into, and actually use. Your through-line project is a hawker-centre revenue dashboard built on a five-stall, twelve-week table (illustrative sample data), so every chapter, tutorial, and lab works on the same realistic dataset instead of disposable toy examples. You finish with a deployed, tested app and a plan for your next one.

Four kinds of material work together, and this guide tells you when to touch each. The Main Book's fourteen chapters explain concepts and the reasoning behind them. The tutorial series (eleven parts) walks you through building, step by step, with verification at every stage. The Companion Workbook contains the ten hands-on labs (W1–W10) you will actually code, plus debugging challenges. This guide ties the three together with pacing, summaries, quizzes, and a glossary — it never replaces the others.

Use this guide actively rather than reading it straight through. Check the Six-Week Pacing Plan at the start of each week, read the matching book chapter before running the tutorial part, and do the lab while the ideas are fresh. Take the checkpoint quiz at the end of each block and read every answer rationale, including for questions you got right. Keep a lab journal: one line per lab noting what worked, what broke, and what you fixed — it becomes the raw material for your Personal Action Plan at the end.

> **Checkpoint — Set up your lab journal now.** Create a single text file (or notebook) titled `lab-journal.md` with one section per lab. After each lab, write two lines: what you verified, and what surprised you. Learners who journal consistently finish the programme because the journal makes progress visible on the weeks when motivation dips.

## Preparation Checklist

Complete every numbered step before Week 1 begins; the checklist takes 20 to 40 minutes on a normal laptop. A virtual environment (a per-project, isolated Python installation, so course packages never clash with your other work) keeps the whole course reproducible. All commands assume a terminal in your project folder; the Windows notes call out the differences.

1. **Confirm Python 3.12.** Run `python3.12 --version` and check the output starts with `Python 3.12`. If the command is missing, install Python 3.12 from python.org or your operating system's package manager first.

2. **Create a labs folder.** Run `mkdir streamlit-mastery-labs && cd streamlit-mastery-labs`. All labs, scripts, and data live here for the whole course.

3. **Create the virtual environment.** Run `python3.12 -m venv .venv`. This makes an isolated Python setup in the `.venv` folder.

4. **Activate it.** On macOS and Linux: `source .venv/bin/activate`. On Windows PowerShell: `.venv\Scripts\Activate.ps1`. Your prompt now shows `(.venv)`; repeat this activation step in every new terminal session.

5. **Install the course packages.** Run `python3.12 -m pip install "streamlit~=1.41.0" pandas altair plotly scikit-learn matplotlib`. The tilde-equals pin keeps Streamlit at version 1.41 while allowing patch fixes, which matches the book and tutorials exactly.

6. **Verify the install.** Run `streamlit --version`; expect output like `Streamlit, version 1.41.x`. If you see `ModuleNotFoundError` or "command not found", the environment is not active — repeat step 4.

7. **Get the sample dataset.** Copy `hawker_sales.csv` (illustrative sample data) from the course repository's `data/` folder into your labs folder. Confirm it opens with 61 lines: a header plus 60 weekly rows.

8. **Pick an editor and confirm git.** Install VS Code (recommended) or your preferred editor, and run `git --version` to confirm git exists; you will use it for the deployment lab.

9. **Smoke-test Streamlit.** Run `streamlit hello` and explore the demo app that opens in your browser at http://localhost:8501. Press Ctrl+C in the terminal to stop it. If this works, your environment is complete.

```text
# A working check looks like this:
$ python3.12 --version
Python 3.12.8
$ source .venv/bin/activate
(.venv) $ streamlit --version
Streamlit, version 1.41.1
```

## Six-Week Pacing Plan

The plan below assumes five to seven hours per week: roughly two hours reading, two hours of tutorials, and two to three hours of lab work. Weeks are deliberately uneven — caching and layout take more lab time than the introduction — and each week's checkpoint is a hard stop where you confirm understanding before moving on. If you fall behind, finish the current week's lab before catching up on reading; hands-on skill decays slower than reading momentum decays fast.

| Week | Tutorial parts | Book chapters | Lab | Checkpoint |
|---|---|---|---|---|
| 1 | part-00-introduction, part-01-your-first-app | Chapters 1–3 | W1, W2 | Chapter self-checks; preview Quiz 1 |
| 2 | part-02-widgets-and-state | Chapter 4 | W3 | Take Checkpoint Quiz 1 |
| 3 | part-03-caching, part-04-layout | Chapters 5–6 | W4, W5 | Chapter self-checks; revisit Quiz 1 rationales |
| 4 | part-05-data-and-charts, part-06-multipage-apps | Chapters 7–9 | W6, W7 | Take Checkpoint Quiz 2 |
| 5 | part-07-forms-and-uploads, part-08-machine-learning | Chapters 10–11 | W8, W9 | Take Checkpoint Quiz 3 |
| 6 | part-09-chatbots, part-10-deployment | Chapters 12–14 | W10, capstone | Take Checkpoint Quiz 4; finish capstone |

> **Checkpoint — The one-lab rule.** Never end a week without running at least one lab to completion, even if it is an old one. The quiz questions and the capstone both assume you have typed the code yourself, not just read it; six weeks of pure reading produces a learner who recognises answers but cannot write them.

## Module Summaries

The fourteen summaries below match the Main Book chapters one to one. Read the summary before the chapter to prime your attention, and again after as a recall test. Each ends with a single takeaway line worth memorising even if everything else fades.

### 1. Why Streamlit Exists

Building a data app with a traditional web stack means learning HTML, CSS, JavaScript, routing, and state handling before showing a single number — a tax most data people never recover from. Streamlit removes that tax: a plain Python script becomes an interactive, shareable app with no front-end code. The chapter positions Streamlit against Flask and Django (full web frameworks), Jupyter (exploration, weak sharing), Gradio (model demos), and Power BI (aggregation dashboards), and is honest about when not to use it. **Takeaway: your script is already a program — Streamlit just adds the browser.**

### 2. The Rerun Execution Model

Streamlit re-executes your entire script top-to-bottom on every interaction — every slider drag, every keystroke, every click. Widget calls simply return their current values, so the script reads like ordinary Python while behaving like an event-driven app. This chapter builds the discipline that follows: keep module-level code cheap, make functions safe to repeat, and treat `st.rerun` as deliberate control flow. **Takeaway: every interaction is a full run — write scripts that are safe to repeat.**

### 3. Your First Data App

Here you create a project folder, make a virtual environment, install Streamlit, and run `streamlit run` on your first script. The chapter establishes the edit-save-see development loop with no build step, and teaches you to read the tracebacks that appear in the browser window when code breaks. Errors stop being terminal mysteries and become labelled, line-numbered feedback. **Takeaway: the dev loop is edit, save, see — and tracebacks are instructions, not insults.**

### 4. Widgets, Session State, and Callbacks

Widgets are the interactive elements — sliders, buttons, select boxes — and each one's call returns its live value on every run. Values that must survive between interactions live in `st.session_state`, a dictionary Streamlit keeps per browser session, connected to widgets through `key` parameters. The chapter resolves the famous confusion that a button's value resets to False immediately, and shows callbacks (`on_click`, `on_change`) as the clean way to update state. **Takeaway: widgets render, session state remembers.**

### 5. Caching: st.cache_data and st.cache_resource

Caching turns repeated heavy work into instant memory lookups. `st.cache_data` memoizes functions that return data and hands every caller a fresh copy, so one session cannot poison another's results; `st.cache_resource` shares true singletons like fitted models and database connections. The chapter covers TTL (time to live), argument fingerprinting, cache invalidation, and the mutation traps that catch nearly everyone once. **Takeaway: data gets copies, resources get shared — never mix them up.**

### 6. Layout, Sidebar, and Visual Structure

Layout widgets — `st.sidebar`, `st.columns`, `st.container`, `st.expander`, `st.tabs` — turn a scrolling script into a designed screen. The chapter dissects the metric row (`st.metric` with label, value, and delta) that headlines most dashboards, and explains responsive behaviour so your app survives phones as well as projectors. Structure is treated as communication: what sits in the sidebar is context, what sits in the main pane is the answer. **Takeaway: layout communicates priority — place everything on purpose.**

### 7. Showing Data: Tables, Metrics, and DataFrames

This chapter draws the line between `st.table` (static, renders everything) and `st.dataframe` (interactive, scrollable, configurable through `column_config`). It explains Arrow rendering — the machinery that moves DataFrames to the browser — and why mixed column types break it, then covers selection events and large-frame hygiene. You learn to show exactly as much data as the decision needs. **Takeaway: pick the renderer for the job, and keep your dtypes clean.**

### 8. Charts and Visualization

Altair leads because its grammar teaches you to think in mappings: encoding channels bind data columns to visual properties like x, y, and color. Plotly earns its place when zoom, hover, and pan matter; matplotlib serves static, publication-style figures. The chapter gives a decision rule for each renderer rather than a gallery, using the hawker dataset (illustrative sample data) for every chart. **Takeaway: a chart is a mapping from columns to visuals — choose the mapping, then the library.**

### 9. Multipage Apps and Project Architecture

Real apps need more than one screen, and this chapter shows the modern way: `st.Page` to define pages and `st.navigation` to arrange them (with the simpler `pages/` directory as the legacy route). It then covers the project structure that keeps multipage apps maintainable — shared code in importable modules, configuration and secrets separated from code, a repo layout that survives handover. **Takeaway: one runtime, many entrypoints, shared modules — not copy-paste.**

### 10. Forms, Validation, and File Uploads

`st.form` batches widget edits so users fill in everything and submit once, instead of triggering a rerun per widget. `st.file_uploader` receives files restricted by MIME type, returning an in-memory `UploadedFile` whose read cursor must be rewound with `seek(0)` before a second read. The chapter pairs inputs with validation patterns and visible feedback — `st.error`, `st.warning`, `st.success`, `st.toast` — so users always know what the app did with their data. **Takeaway: batch inputs, validate everything, and always show what happened.**

### 11. Machine Learning Workflows

The core pattern is the train/serve split: training happens offline or once at startup, while the app serves predictions per interaction. `st.cache_resource` holds the fitted model so it loads exactly once no matter how many reruns or users arrive. The chapter builds a complete scikit-learn example on the hawker data (illustrative sample data), covering both single-inference UX and batch prediction over a table. **Takeaway: train once, cache the model, serve every rerun.**

### 12. Chatbots and LLM Apps

`st.chat_message` and `st.chat_input` are the whole chat interface; the transcript is a list you own in `st.session_state`, which is what makes history persist across a conversation. The chapter adds streaming for perceived speed, then the grown-up topics: guardrails, cost awareness, and keeping a deterministic mock assistant so your app works offline and in tests. **Takeaway: the transcript is your list — the model is stateless, your session state is not.**

### 13. Debugging, Testing, and Performance

Debugging starts with traceback literacy: read the last line, then find the first frame that belongs to your script. The chapter introduces AppTest, Streamlit's testing framework, which runs your app headlessly so tests can set widget values and assert on outputs — testing the app, not just its functions. Profiling closes the loop: measure which frames make a rerun slow before you optimise anything. **Takeaway: read the last line first, test the app end to end, profile before optimising.**

### 14. Deployment and Security

Deployment makes the app permanently reachable: Streamlit Community Cloud for zero-operations starts, Docker containers for controlled environments, with reverse-proxy notes for corporate networks. Security centres on secrets — credentials belong in `secrets.toml` or the platform's secret store, read only through `st.secrets`, never committed to git — plus authentication patterns for restricted audiences. The chapter ends with a deployment checklist you will use in the capstone. **Takeaway: secrets never live in code, and no deploy happens without the checklist.**

## Lab Index

Ten labs carry the hands-on load, one per workbook section, each with objectives, setup, numbered tasks, verification checkpoints, and a stretch goal. The time boxes below are targets for a learner with the preparation checklist complete; stretch goals are optional and never block the next lab. Run labs in order — each one assumes the previous lab's working folder.

| Lab | Title | Focus | Time box |
|---|---|---|---|
| W1 | First Data App | Environment check, `streamlit run`, first script in the browser | 45 minutes |
| W2 | Rerun Tracing | Predict and log what re-executes on each interaction | 45 minutes |
| W3 | Widgets and State | Keys, `st.session_state`, callbacks; fix the button-reset bug | 60 minutes |
| W4 | Caching | Before/after timings, `cache_data` vs `cache_resource`, TTL | 60 minutes |
| W5 | Layout | Sidebar, columns, expander, the metric row | 60 minutes |
| W6 | Data and Charts | Hawker table (illustrative sample data), `st.dataframe`, Altair and Plotly | 75 minutes |
| W7 | Multipage Refactor | Split W6 into pages with `st.Page` and `st.navigation` | 75 minutes |
| W8 | Forms and Uploads | Batched form, CSV upload with validation and feedback | 75 minutes |
| W9 | ML App | Cached model, single and batch prediction | 90 minutes |
| W10 | Chatbot | Mock assistant, transcript in session state, streaming | 90 minutes |

> **Checkpoint — Verify before you move on.** Every lab task ends with a "Checkpoint: you should see…" line. If the checkpoint fails, stop and fix it before continuing — ten labs of small unnoticed failures are how learners arrive at the capstone with an app that half-works, and debugging ten old labs at once is misery.

## Checkpoint Quizzes

Four checkpoint quizzes anchor the six-week plan, one at the end of each major block. Each quiz has six questions (multiple choice or true/false), is open-book, and takes about ten minutes. The pass mark is five of six; the answers below each quiz include a one-sentence rationale for every question, so read them even for questions you answered correctly. If you score below five, revisit the named chapters before moving on, and retake the quiz a day later.

### Quiz 1 — Foundations, Rerun, and State (Chapters 1–4)

1. A visitor moves a slider in your app. What does Streamlit do? (A) Re-runs the entire script top-to-bottom (B) Re-runs only the slider's line (C) Does nothing until you press Save (D) Restarts the server.

2. True or false: you must write HTML and route handlers before a Streamlit app will run.

3. Which command starts your app? (A) `python app.py --web` (B) `streamlit run app.py` (C) `streamlit start app.py` (D) `flask run app.py`.

4. Where does a widget's value live between reruns? (A) In `st.cache_data` (B) In session state managed by Streamlit, tied to the widget's key (C) In a global variable (D) Nowhere — values are lost.

5. True or false: `st.button` returns True only during the run triggered by clicking it.

6. What is `st.session_state`? (A) A per-session dictionary your script can read and write (B) A database shared by all users (C) A cache for DataFrames (D) A configuration file.

### Answers — Quiz 1

1. A — every interaction re-executes the whole script top-to-bottom; that is the rerun model.
2. False — Streamlit renders a complete app from pure Python; no HTML or routing is required.
3. B — `streamlit run app.py` launches the development server and opens the browser.
4. B — Streamlit keeps widget values per session, connected through the widget's `key`.
5. True — the button is transient: True for the click's run only, then False again.
6. A — `st.session_state` is a per-browser-session dictionary for values that must survive reruns.

### Quiz 2 — Caching, Layout, and Charts (Chapters 5–8)

1. Which decorator fits a scikit-learn model loaded once and shared by every session? (A) `st.cache_data` (B) `st.cache_resource` (C) `st.form` (D) `st.spinner`.

2. True or false: `st.cache_data` hands each caller a copy of the cached return value.

3. In `st.cache_data(ttl=600)`, the TTL means: (A) the app may run 600 seconds total (B) the cached value stays valid for 600 seconds (C) the cache holds at most 600 entries (D) reruns wait 600 milliseconds.

4. Which renderer shows a static, fully rendered table with no scrolling? (A) `st.dataframe` (B) `st.table` (C) `st.metric` (D) `st.columns`.

5. In `st.metric("Revenue", "S$7,556", delta="+12%")`, the delta argument shows: (A) the headline value (B) an indicator of change against a reference (C) a chart (D) a tooltip.

6. True or false: in Altair, encoding channels bind data columns to visual properties such as x, y, and color.

### Answers — Quiz 2

1. B — models are singletons shared across sessions, which is exactly what `st.cache_resource` is for.
2. True — every cache-data hit returns a fresh copy, so callers cannot poison the cache by mutation.
3. B — TTL is time to live: after 600 seconds the entry is stale and the function recomputes.
4. B — `st.table` renders the whole frame statically; `st.dataframe` scrolls and filters.
5. B — delta is the small change indicator that makes a headline number meaningful.
6. True — encoding channels are Altair's core idea: columns mapped to visual properties.

### Quiz 3 — Architecture, Forms, and ML (Chapters 9–11)

1. Which pair of calls defines pages in the modern multipage API? (A) `st.Page` and `st.navigation` (B) `st.route` and `st.link` (C) `st.tab` and `st.menu` (D) `st.window`.

2. Inside `st.form`, widget interactions: (A) trigger a rerun immediately (B) are held until `st.form_submit_button` is pressed (C) are disabled (D) clear session state.

3. You read an `UploadedFile` once, read it again, and get empty bytes. Why? (A) Streamlit deleted the file (B) the read cursor sits at the end — call `seek(0)` (C) the MIME type expired (D) the cache missed.

4. True or false: a sound ML app pattern trains once at startup, caches the model, and only predicts per interaction.

5. Where should validation feedback appear? (A) Only in `print()` to the terminal (B) In the app via `st.error`/`st.warning`/`st.success` (C) Only in the log file (D) Nowhere — silent success is best.

6. Shared loading code in a multipage app should live: (A) copy-pasted into every page (B) in an importable module each page uses (C) in `secrets.toml` (D) in the browser's storage.

### Answers — Quiz 3

1. A — `st.Page` defines each page and `st.navigation` arranges them in the current API.
2. B — forms batch edits and apply them together on submit, producing one rerun instead of many.
3. B — reading a BytesIO-like object moves its cursor to the end; `seek(0)` rewinds it for the next read.
4. True — the train/serve split keeps reruns fast and costs predictable.
5. B — feedback belongs where the user is looking, using the st.error/warning/success family.
6. B — shared code goes in an importable module; copy-paste guarantees version drift between pages.

### Quiz 4 — Chat, Quality, and Shipping (Chapters 12–14)

1. Which two elements build a chat interface? (A) `st.chat_message` and `st.chat_input` (B) `st.text` and `st.button` (C) `st.table` and `st.metric` (D) `st.tabs` and `st.columns`.

2. Chat history between messages should be stored: (A) in `st.session_state` (B) in `st.cache_data` (C) in a module-level global (D) nowhere.

3. What does AppTest do? (A) Deploys the app (B) Runs the app script in a test harness so tests can set widgets and assert outputs (C) Profiles memory use (D) Formats code.

4. True or false: committing `secrets.toml` with real API keys is acceptable as long as you make the repository private later.

5. An environment variable is: (A) a named setting provided to a process by its runtime environment (B) a Python module (C) a widget property (D) a chart type.

6. A container image is: (A) a screenshot of the app (B) a packaged snapshot of the runtime and dependencies used to deploy consistently (C) a git branch (D) a cache layer.

### Answers — Quiz 4

1. A — `st.chat_message` renders transcript bubbles and `st.chat_input` collects new turns.
2. A — the transcript is per-conversation, per-session state; caches and globals are the wrong tool.
3. B — AppTest executes the app headlessly, letting tests interact with widgets and assert results.
4. False — history is recoverable from git; a leaked key must be rotated, so secrets never enter version control.
5. A — environment variables carry configuration such as tokens from the runtime to the process.
6. B — a container image bundles runtime and dependencies so the app deploys the same everywhere.

> **Checkpoint — Read the rationale, not just the letter.** Scoring five of six matters less than being able to explain all six answers aloud. If any rationale surprises you, reread that chapter section and run the related lab checkpoint again; surprises are where the gaps hide.

## Glossary

Thirty-one terms cover the vocabulary this course assumes; each definition is one or two sentences, and the term's first chapter is the best place to see it working. Skim this list before Week 1 and return whenever a quiz rationale uses a word you cannot define yourself.

| Term | Definition |
|---|---|
| Altair | A declarative Python charting library built on a grammar of graphics; Streamlit's built-in chart functions render through it. |
| AppTest | Streamlit's testing framework (`streamlit.testing.v1`) that runs your app script headlessly so tests can set widget values and assert on outputs. |
| st.cache_data | Decorator that memoizes a function returning data; each cache hit hands back a fresh copy of the result. |
| st.cache_resource | Decorator for global singletons such as models and connections; every session shares the same object. |
| callback | A Python function Streamlit runs — via `on_click` or `on_change` — when a widget changes, just before the next rerun. |
| column_config | Configuration passed to `st.dataframe` or `st.table` that controls how each column displays, such as width, number format, or progress bars. |
| container | In Streamlit, an `st.container` placeholder that holds widgets added in order inside a layout. |
| container image | A packaged, versioned snapshot of a filesystem with your app, runtime, and dependencies; Docker runs apps from images. |
| dataframe | The pandas two-dimensional labelled table that carries data through your app; also the name of Streamlit's interactive renderer for it. |
| delta | The optional change indicator on an `st.metric`, shown above or below the headline value against a reference. |
| deployment | Making an app permanently reachable by hosting it on a platform so other people can open it in a browser. |
| encoding channel | In Altair, a named mapping — x, y, color, size — that binds a data column to a visual property of the chart. |
| environment variable | A named value provided to a process by its runtime environment, commonly used for configuration such as tokens outside the code. |
| form | An `st.form` context that batches widget edits and applies them together when `st.form_submit_button` is pressed. |
| hashable | Able to be reduced to a stable value usable as a dictionary key or cache fingerprint; `st.cache_data` fingerprints its function's arguments this way. |
| matplotlib | The classic Python plotting library, embedded in Streamlit through `st.pyplot` for static, publication-style figures. |
| metric | An `st.metric` call that renders one headline number with an optional delta; the top row of most dashboards. |
| MIME type | The media type label — for example `text/csv` or `image/png` — that tells systems what a file's content is; uploaders restrict files by it. |
| multipage | An app split into several pages the visitor navigates, each with its own entrypoint script sharing one runtime. |
| navigation | The `st.navigation` call (plus its rendered menu) that defines the set and order of pages in a multipage app. |
| st.Page | The object describing one page — its entrypoint function or file, title, and icon — in the modern multipage API. |
| Plotly | An interactive charting library; `st.plotly_chart` gives visitors zoom, hover, and pan. |
| profiler | A tool such as cProfile that measures where time goes, used to find the slow frames inside a rerun. |
| rerun | Streamlit's core behaviour: re-executing the entire script top-to-bottom on every interaction. |
| secrets.toml | A local file under `.streamlit/` holding credentials, read only through `st.secrets` and never committed to version control. |
| serialization | Converting an object into bytes and back so it can be stored or sent; caching and Arrow rendering both depend on it. |
| session state | `st.session_state`: a per-visitor dictionary that survives reruns within one browser session. |
| TTL | Time to live: the number of seconds a cached entry stays valid before it must be computed again. |
| traceback | The report Python prints when an exception occurs, listing the call stack so you can find the failing line. |
| uploader | The `st.file_uploader` widget, which receives visitor files as in-memory `UploadedFile` objects. |
| widget | An interactive element — slider, button, select box — whose value your script reads and whose interaction triggers a rerun. |

## Personal Action Plan

Complete this worksheet within 48 hours of finishing the programme, while the material is fresh and your ambitions are honest. The three prompts are deliberately concrete: a named app with a named user beats a vague intention to "learn more Streamlit", a named gap beats a vague plan to revise, and a named deployment target makes the security checklist real. Bring the completed sheet to your first cohort office hour, or send it to your trainer — the plan is the bridge between a finished course and a shipped app.

**Prompt 1 — The one data app I will build in the next 30 days (what it does, and who will use it):**

____________________________________________________________

____________________________________________________________

____________________________________________________________

**Prompt 2 — The module or lab I will revisit first, and why (name the chapter, the lab, and the gap you noticed):**

____________________________________________________________

____________________________________________________________

____________________________________________________________

**Prompt 3 — Where I will deploy it, and which secret it will need (name the secret only — never write the value):**

____________________________________________________________

____________________________________________________________

____________________________________________________________

> **Checkpoint — Book the review before you need it.** Put a 30-minute reminder in your calendar 30 days from now titled "review my action plan". When it fires, answer one question honestly: is the app from Prompt 1 running somewhere other than your laptop? If yes, write down the next constraint you hit; if no, Prompt 2 tells you exactly where to restart.
