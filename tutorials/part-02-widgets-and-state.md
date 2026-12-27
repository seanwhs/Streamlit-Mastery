Status: Completed 2026-12-26 | Series: Streamlit Mastery | Next: part-03-caching.md
# Part 2 — Widgets, State, and Callbacks

This part makes Hawker Insights interactive: a stall filter, a week slider, a reset button, and two counters that prove what survives a rerun and what does not. You will learn how widgets store their values, how `st.session_state` persists data across reruns, and why callbacks are the safe way to reset widgets. Budget about 60 minutes.

## The Target

You open the app and use a sidebar that was not there before: a "Stall" dropdown, a "Show weeks from" slider, and a "Reset filters" button. Choosing Tian Tian Chicken Rice re-renders the chart and table with only that stall's twelve rows, and sliding the start week to 2026-W09 trims the view to the last four weeks. Clicking "Count me" increments a counter that stays incremented through every later interaction, and clicking "Reset filters" snaps both filters back to their defaults while the run counter keeps climbing — because a reset changes the filters, not the session. In short: widgets steer the app, and session state remembers things between reruns.

## The Concept

A widget is an input element — a selectbox, slider, or button — that renders in the page and triggers a rerun when the viewer changes it. Every rerun recreates the widgets from the script, so where do their current values live? The answer is `st.session_state`, a per-session dictionary that Streamlit keeps alive between reruns and that your script can read and write like any other dict. When you give a widget a `key`, its current value is stored in session state under that key, your script can read it back through the widget's return value on every rerun, and you can overwrite it programmatically by assigning to the key. Anything not in session state — a plain local variable, for example — is rebuilt from scratch on every rerun and vanishes the moment the run ends.

A callback is a function you attach to a widget with `on_click` or `on_change`, and Streamlit executes it before the next rerun begins. That timing is the entire trick behind the reset button: a callback runs in the gap between "the viewer clicked" and "the script starts again", so values it writes into `st.session_state` are already in place when the widgets are rebuilt. The tempting alternative — an `if st.button:` block that assigns new values to local variables — fails for reasons the Pitfall Trap below dissects. Remember one rule from this part: buttons are for actions that should happen once per click, and callbacks are how those actions reach state.

> **Key Concept — Widget values live in st.session_state, keyed by the widget's key.** Passing `key="stall_pick"` to a selectbox stores the viewer's choice at `st.session_state["stall_pick"]` for the whole session, across any number of reruns. Writing a new value to that key — ideally from an `on_click` callback — changes what the widget shows the next time it renders. Local variables, by contrast, exist only inside the current run.

## The Implementation

**Step 1 — Add the two filter widgets.** Give both widgets keys so their choices live in session state, and compute the filtered view from their return values. ISO week labels such as 2026-W09 sort correctly as strings, so a simple `>=` comparison trims the weeks.

**Step 2 — Count reruns with session state.** Add a line that reads a counter from `st.session_state`, adds one, and stores it back. Every rerun — widget change, button click, anything — bumps the number, which makes the rerun model visible on screen.

**Step 3 — Reset filters with a callback.** Attach a function via `on_click` that writes the default values into the two widget keys. Because callbacks run before the rerun, the widgets pick up the restored values as if the viewer had selected them by hand. A second button counts its own clicks through a callback, giving you a clean demo of state that persists.

Here is the complete app.py with all three steps applied:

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
STALLS = sorted(df["stall"].unique())
FIRST_WEEK = df["week"].min()


def reset_filters():
    st.session_state["stall_pick"] = "All stalls"
    st.session_state["week_pick"] = FIRST_WEEK


def count_click():
    st.session_state["clicks"] = st.session_state.get("clicks", 0) + 1


st.sidebar.header("Filters")
st.sidebar.button("Reset filters", on_click=reset_filters)
stall_pick = st.sidebar.selectbox("Stall", ["All stalls"] + STALLS, key="stall_pick")
week_pick = st.sidebar.select_slider(
    "Show weeks from", options=list(df["week"].unique()), value=FIRST_WEEK, key="week_pick"
)

st.sidebar.button("Count me", on_click=count_click)
st.sidebar.write(f"Count me clicked: {st.session_state.get('clicks', 0)} times")

st.session_state["run_count"] = st.session_state.get("run_count", 0) + 1
st.sidebar.write(f"Script runs this session: {st.session_state['run_count']}")

view = df[df["stall"] == stall_pick] if stall_pick != "All stalls" else df
view = view[view["week"] >= week_pick]

st.subheader(f"Weekly revenue — {stall_pick}")
weekly = view.groupby("week", as_index=False)["revenue_sgd"].sum()
st.line_chart(weekly, x="week", y="revenue_sgd")

st.subheader("Filtered weekly sales")
st.dataframe(view, use_container_width=True)
```

```bash
streamlit run app.py
```

## The Verification

Run `streamlit run app.py` and work through these checkpoints in order.

- The sidebar shows a Filters header, the Reset filters and Count me buttons, a Stall dropdown at "All stalls", and a week slider at 2026-W01, with the two counters beneath.
- The main area reads "Weekly revenue — All stalls"; selecting Tian Tian Chicken Rice retitles it and shrinks the table to that stall's 12 rows.
- Sliding "Show weeks from" to 2026-W09 leaves exactly 4 weeks (2026-W09 through 2026-W12) for the chosen stall.
- "Script runs this session" climbs by one on every interaction — it should already show a higher number than the first load.
- "Count me clicked" rises by exactly one per click and never resets when you change other widgets.
- Clicking "Reset filters" returns the dropdown and slider to their defaults and redraws the full chart, while the run counter keeps growing.

No Python handy? Open the portal → Live Demo and load the `session-state` sample. Click its action button a few times and watch its counter survive several reruns, then compare it with any value that is not backed by session state, which reverts on the next interaction. Reset the sandbox state and the counter disappears — the same session-scoped lifetime your app's state now has.

> **Pitfall Trap — The reset button that forgets everything.** The tempting version is `if st.sidebar.button("Reset filters"): stall_pick = "All stalls"`, and it fails three ways at once. The button returns True only during the single rerun caused by the click; the local variable dies when that rerun ends; and on the next rerun the widget rebuilds itself from its stored state under its key, not from your variable. Fix it the way this part does: give the widgets keys and put the reset inside an `on_click` callback that assigns to `st.session_state["stall_pick"]` and `st.session_state["week_pick"]`, so the new values are already in place before the script reruns.

## Where You Are

Hawker Insights now responds to its user: filters re-render the data, a callback resets them, and two counters make session state concrete. The app still rereads the CSV on every single rerun, which is invisible with sixty rows and would be painful with a real database. Part 3 introduces `st.cache_data` and `st.cache_resource` to make loading instant and to demonstrate exactly how Streamlit's caching behaves. The Main Book goes deeper in Chapter 4 on widgets, keys, and callbacks, with Chapter 2 supplying the rerun model beneath them.
