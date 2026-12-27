Status: Completed 2026-12-26 | Series: Streamlit Mastery | Next: part-02-widgets-and-state.md
# Part 1 — Your First App

In this part you write and run your first Streamlit app, starting from a two-line hello world and finishing with a chart over the hawker dataset. Along the way you meet the rerun model that makes Streamlit tick and set up the edit-refresh loop you will use in every later part. Budget about 45 minutes, including a couple of false starts.

## The Target

You open http://localhost:8501 and see Hawker Insights: a bold title, a caption noting the data is illustrative sample data, a line chart of weekly revenue climbing from about S$27,600 in 2026-W01 to about S$40,600 in 2026-W12, and a scrollable table of the 60 sample rows. When you edit app.py and save, the browser asks whether to rerun the script, and after one click the new version appears — no server restart, no build step, no HTML. That feedback loop of edit, save, rerun, see is the daily habit of Streamlit development, and by the end of this part it belongs to you.

## The Concept

A Streamlit app is a Python script that the framework executes top to bottom every time a viewer interacts with it, then renders the output in the browser. Each open browser tab is a session, and inside a session every interaction — a click, a drag, a typed character — triggers a rerun of the entire script from the first line. The values a script computes do not survive a rerun, because the script simply starts over; what makes apps feel interactive is that the viewer's actions arrive as widget inputs and the whole script re-executes with those inputs. This rerun model is the single most important mental model in the series, and almost every later feature (state, caching, multipage navigation) is an answer to a question it raises.

Contrast this with the traditional web stack you did not have to learn. A framework like Flask makes you write routes, templates, and request handlers, then glue them to your analysis; Streamlit deletes that layer. Your script calls display functions — called elements, such as `st.title` or `st.line_chart` — and Streamlit renders each one in order of execution. A script becomes an app; a chart call becomes a chart. The price of that simplicity is the rerun tax, which Parts 2 and 3 teach you to manage.

> **Key Concept — Every interaction reruns the whole script.** Press a button, and Streamlit re-executes app.py from line one, using the widget values the viewer just set. Nothing persists between runs by default; interactivity comes from reruns, not from long-lived server processes. When something surprising happens later — a value resets, a chart flickers, a load repeats — ask first: "what happened on this rerun?"

## The Implementation

**Step 1 — Run a hello world.** Inside hawker-insights with the venv active, create hello.py with two lines, then run it with `streamlit run`, the command that executes a script inside Streamlit's server and serves it to your browser. This is the pattern for every script you will ever run in the framework.

```python
import streamlit as st

st.title("Hello, hawker friends!")
st.write("If you can read this in a browser tab, your toolchain works.")
```

```bash
streamlit run hello.py
```

Streamlit prints the local URL and opens a browser tab at http://localhost:8501 showing your title and message. Keep the terminal open; the server process is what serves the page, and Ctrl+C stops it.

**Step 2 — Build the first real app.py.** Now replace the toy script with the start of Hawker Insights. The script reads the CSV with pandas, groups the sixty rows into weekly totals, and draws a line chart, then shows the raw rows beneath. Note the relative path `data/hawker_sales.csv`: Streamlit resolves paths against the directory it was launched from, so run the app from the hawker-insights folder.

```python
import pandas as pd
import streamlit as st

st.set_page_config(
    page_title="Hawker Insights",
    layout="wide",
)

st.title("Hawker Insights")
st.caption("Weekly sales for five stalls at Maxwell Food Centre. Illustrative sample data.")

df = pd.read_csv("data/hawker_sales.csv")

st.subheader("Weekly revenue, all stalls")
weekly = df.groupby("week", as_index=False)["revenue_sgd"].sum()
st.line_chart(weekly, x="week", y="revenue_sgd")

st.subheader("Raw weekly sales")
st.dataframe(df, use_container_width=True)
```

```bash
streamlit run app.py
```

`st.set_page_config` must be the first Streamlit call in the script; it sets the browser-tab title and switches the page to a wide layout that suits a dashboard. `st.dataframe` renders an interactive, sortable table that scrolls rather than stretching the page.

**Step 3 — Learn the dev loop.** With the app still running, edit app.py — change the caption to add "built with Streamlit" — and save. The browser shows a "Source file changed" prompt; click "Rerun", or click "Always rerun" to make saves apply automatically for this session. You never restart the server for code changes, and you only restart it when you install packages or change the script path.

## The Verification

Run `streamlit run app.py` from inside hawker-insights and check each point against your screen.

- A browser tab opens at http://localhost:8501 with the tab title "Hawker Insights".
- The header shows "Hawker Insights" and a caption containing "Illustrative sample data".
- The line chart has twelve points, starting near S$27,600 (2026-W01) and ending near S$40,600 (2026-W12), with a visible dip because the final week is lower than 2026-W11.
- The table lists 60 rows with the columns week, stall, hawker_centre, covers, revenue_sgd, and avg_queue_min, and you can sort and scroll it.
- Saving an edit while the app runs pops the "Source file changed" prompt, and "Rerun" applies the change instantly.

No Python handy? Open the portal → Live Demo and load the `hello` sample. It mirrors this part's rerun behaviour: touch the sample's widget and the sandbox's run counter ticks up while the rendered output stays in place, showing that each interaction re-executes the script. Reset the sandbox state and the counter returns to its start, just like a fresh browser session.

> **Pitfall Trap — Running it with python instead of streamlit.** The most common first-day mistake is `python app.py`. The script executes in a plain terminal, prints a warning telling you to use `streamlit run`, and shows nothing in a browser, because without the framework's runtime there is no page to render. The fix is simply `streamlit run app.py` (or `python -m streamlit run app.py` when the bare command is not found). A close cousin is a `ModuleNotFoundError: pandas` in the browser: that means the server picked a different interpreter than your venv, so stop the server, activate the venv, and launch again.

## Where You Are

You can now turn a CSV into a live, charted web app with two dozen lines of Python, and you own the edit-save-rerun loop that powers the rest of the series. Hawker Insights is real but rigid: the chart always shows all five stalls, because no widget exists to change anything yet. Part 2 adds filters, buttons, and session state — and shows why the rerun model makes state the trickiest idea in Streamlit. The Main Book covers the same ground in Chapter 2 (the rerun execution model) and Chapter 3 (your first data app, including reading browser tracebacks).
