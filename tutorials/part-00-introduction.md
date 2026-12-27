Status: Completed 2026-12-26 | Series: Streamlit Mastery | Next: part-01-your-first-app.md
# Part 0 — Welcome and the Road Ahead

This opening part gets your machine ready before you write a single line of app code. You will confirm Python 3.12, build a virtual environment, install Streamlit and pandas, and set up the project folder that the whole series grows inside. Budget about 20 minutes, and most of that is waiting for pip rather than typing.

## The Target

By the end of this part you can open a terminal, type one version command, and see proof that Streamlit and pandas are installed and importable. You will also have a project folder called hawker-insights with the sample dataset parked in the right place, so Part 1 can read it on its first run. That is a small deliverable, but it removes the classic first-day failure: packages living under a different Python than the one running your script.

Looking further ahead, the folder you set up today ends the series as Hawker Insights, a multipage Streamlit data app for five hawker stalls at Maxwell Food Centre in Singapore. A stall manager opens it in a browser, filters weekly sales with widgets, uploads a fresh CSV, predicts revenue with a small trained model, chats with a rule-based assistant, and finally deploys the whole thing so colleagues can open it from anywhere. Every part adds one feature to that one continuous app, and this part lays the foundation it runs on.

## The Concept

This series is for working adults and developers who know basic Python 3.12 — variables, functions, imports, and reading a traceback — but have never shipped a web app. You do not need HTML, CSS, JavaScript, or framework experience, because Streamlit's promise is that a plain Python script becomes an interactive web app with no front-end code. If you can write `python my_script.py` and read a CSV with pandas, you are ready.

The whole series follows a Four-Question framing, and each part repeats it locally. What is Streamlit? A Python framework that turns a script into an interactive web app by rerunning the script in your browser. Why does it exist? Because data people lose weeks to web plumbing that has nothing to do with their analysis. When should you reach for it? For internal tools, dashboards, prototypes, and machine-learning demos — not for consumer marketing sites. How will you learn it? By building one app part by part, with verification steps that tell you exactly what to see on screen.

The project map below shows all eleven parts, the Main Book chapter that covers each topic in depth, and whether the embedded playground in the companion portal has a matching sandbox sample. When a later part says "open the portal → Live Demo", you are using that playground: a client-side simulator of Streamlit's rerun, state, and cache semantics that runs entirely in your browser, with no Python installed. It mirrors the tutorials sample by sample.

| Part | File | You build | Main Book chapter | Portal sample |
|---|---|---|---|---|
| 0 | part-00-introduction.md | Tooling and the map | Ch. 1 (orientation) | none |
| 1 | part-01-your-first-app.md | Hello world and the first chart | Ch. 3 | hello |
| 2 | part-02-widgets-and-state.md | Filters, session state, callbacks | Ch. 4 | session-state |
| 3 | part-03-caching.md | Cached data loading | Ch. 5 | caching |
| 4 | part-04-layout.md | Sidebar, metrics, tabs | Ch. 6 | layout |
| 5 | part-05-data-and-charts.md | Column config, Altair, deltas | Ch. 7–8 | charts |
| 6 | part-06-multipage-apps.md | st.Page / st.navigation refactor | Ch. 9 | none (real app) |
| 7 | part-07-forms-and-uploads.md | Review form, CSV upload validation | Ch. 10 | none (real app) |
| 8 | part-08-machine-learning.md | RandomForestRegressor predictor | Ch. 11 | none (real app) |
| 9 | part-09-chatbots.md | Rule-based hawker assistant | Ch. 12 | chat |
| 10 | part-10-deployment.md | Docker, secrets, Community Cloud | Ch. 14 | none (real app) |

Repo conventions are simple and worth memorising. All code in the project is MIT-licensed, so you may reuse the app files in your own work; all documentation, including this series, is CC BY-SA 4.0. The dataset hawker_sales.csv — twelve weeks of revenue, covers, and queue times for five stalls at Maxwell Food Centre — is illustrative sample data created for this project, not real business figures, and every tutorial labels it as such. The parts teach the Streamlit 1.4x API as stable, verifiable behaviour.

> **Key Concept — A Streamlit app is a script, not a server.** Traditional web apps run a server process that answers requests with templates. A Streamlit app is a plain Python script that the framework executes top to bottom, renders in the browser, and re-executes whenever you interact with a widget. You will meet this rerun model properly in Part 1; keep it in mind as the one idea the whole series builds on.

## The Implementation

**Step 1 — Confirm Python 3.12.** Open a terminal and check the interpreter you will build with; this series standardises on 3.12 so every command prints the same result everywhere.

```bash
python --version
# Python 3.12.7  (any 3.12.x is fine)
```

If the command is not found, try `python3 --version` on macOS or Linux, or `py --version` on Windows, and note which spelling works — you will reuse it in every later step.

**Step 2 — Create the project folder and park the sample data.** Make a folder called hawker-insights with a data subfolder and copy hawker_sales.csv from this repository's data folder into it; the path below assumes you run it from the folder containing the streamlit-mastery checkout.

```bash
mkdir -p hawker-insights/data
cp streamlit-mastery/data/hawker_sales.csv hawker-insights/data/
wc -l hawker-insights/data/hawker_sales.csv
# 61 hawker-insights/data/hawker_sales.csv
```

Sixty-one lines means one header row plus sixty data rows: twelve weeks for each of five stalls. If `wc -l` reports anything else, re-copy the file before moving on.

**Step 3 — Create and activate a virtual environment.** A virtual environment (venv) is a private, per-project folder of packages, so this project's dependencies never collide with another project's. Create one inside hawker-insights and activate it.

macOS or Linux:

```bash
cd hawker-insights
python3 -m venv .venv
source .venv/bin/activate
```

Windows (PowerShell):

```bash
py -3.12 -m venv .venv
.venv\Scripts\activate
```

After activation your prompt shows a (.venv) prefix; if it disappears in a new terminal, rerun the activation line before continuing.

**Step 4 — Install Streamlit and pandas.** Always install through `python -m pip`, which guarantees packages bind to the activated interpreter rather than some other Python on your PATH; this pulls Streamlit (targeting 1.41 or newer 1.4x) and pandas 2.x with their dependencies.

```bash
python -m pip install --upgrade pip
python -m pip install streamlit pandas
```

**Step 5 (optional) — Wire up VS Code.** VS Code with the Python extension gives you linting, autocomplete, and a friendly interpreter picker, but every step also works from a plain terminal. Install it, open the hawker-insights folder, press Ctrl+Shift+P, run "Python: Select Interpreter", and choose the .venv entry.

```bash
code --install-extension ms-python.python
```

## The Verification

No app runs yet, so verification is a set of environment checks. Run each command from inside hawker-insights with the venv active, then compare what you see against the bullets.

```bash
streamlit --version
python -c "import pandas; print(pandas.__version__)"
wc -l data/hawker_sales.csv
```

- The first command prints a line like `Streamlit, version 1.41.1`; any 1.4x number is fine.
- The one-liner prints a pandas 2.x version, proving pandas binds to the same interpreter as Streamlit.
- `wc -l` reports 61 lines: one header plus sixty data rows.
- Your prompt still shows the (.venv) prefix, so later installs stay inside the project.

If every bullet matches, your toolchain is done and Part 1 can start coding inside this exact folder.

> **Pitfall Trap — streamlit: command not found.** The classic day-one failure is installing Streamlit into one Python and running it with another, usually because the venv was never activated or a fresh terminal opened a fresh shell. Diagnose with `which python` on macOS or Linux, or `where python` on Windows: if the path does not mention .venv, run the activation command again. The bulletproof alternative is to always call `python -m streamlit --version` here, and later `python -m streamlit run app.py`, which uses the activated interpreter directly and sidesteps PATH problems entirely.

## Where You Are

Your machine now has a verified Python 3.12 environment, Streamlit and pandas in a project venv, and the sample dataset in place — everything Part 1 assumes. In Part 1 you run your first `streamlit run`, meet the rerun model, and turn the CSV into a live chart. The Main Book's Chapter 1 covers why Streamlit exists and where it sits next to Flask, Jupyter, and Power BI, and Chapter 3 walks the first-app day in more depth.
