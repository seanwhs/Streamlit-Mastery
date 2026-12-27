Status: Completed 2026-12-26 | Series: Streamlit Mastery | Next: part-07-forms-and-uploads.md
# Part 6 — Multipage Apps

Hawker Insights has outgrown one script, so this part refactors it into a multipage app: a small entrypoint that declares the navigation, and a pages/ directory holding one script per page. You will split the current single-page app into Overview, Insights, and Upload pages, and learn how Streamlit routes between them while session state persists across the boundaries. Budget about 75 minutes, most of it moving code you already understand.

## The Target

You run the same command, `streamlit run app.py`, and the app now opens with page links in the sidebar: Overview, Insights, and Upload, with Overview highlighted as the default. Overview keeps the filters, three metric cards, the weekly line chart, and the data table; Insights shows the stall league bars, the trend lines, and the configured table from Part 5; Upload offers a file picker that previews any CSV you drop on it, falling back to the built-in sample until then. Clicking a page link swaps the main content and updates the address bar, and a filter you set on Overview is still applied when you navigate away and back, because the session is one continuous run of state across pages.

## The Concept

A multipage app in modern Streamlit is a router you declare in code. `st.Page` wraps one page: you hand it a file path (relative to the entrypoint file), a display title, an icon, and optionally `default=True` to mark which page opens first. `st.navigation([pages])` takes the list, renders the page switcher in the sidebar, and returns the page the viewer currently selected; calling `page.run()` then executes that page's script top to bottom. Streamlit's documentation marks the older auto-detected pages/ directory as the legacy method and recommends exactly this st.Page and st.navigation pattern, which also leaves you free to organise files as you please.

Two consequences follow from the execution model, and both matter daily. First, each page is a full script run: when the viewer clicks a page link, Streamlit reruns app.py, which calls `page.run()`, which executes only the selected page's script — so page code must be self-contained, loading its own data through the shared utils module. Second, `st.session_state` is shared across all pages in the session, which is why the filter keys from Part 2 survive navigation, and why two pages must not use the same widget keys for different meanings. The `st.set_page_config` call stays in the entrypoint alone; a second call anywhere else would raise an error on the rerun.

> **Key Concept — One entrypoint, many page scripts; navigation is a widget.** app.py declares the pages and calls `page.run()`; each page script runs only when selected, top to bottom like any other run. The page switcher Streamlit draws in the sidebar behaves like any widget: choosing a page is an interaction that triggers a fresh run, and st.session_state carries over to it untouched.

## The Implementation

**Step 1 — Shrink app.py into an entrypoint.** The file keeps only the page configuration, the navigation, and the run call. Note that page paths are relative to app.py, and `default=True` makes Overview the landing page.

```python
import streamlit as st

st.set_page_config(
    page_title="Hawker Insights",
    layout="wide",
)

overview = st.Page("pages/overview.py", title="Overview", icon=":material/home:", default=True)
insights = st.Page("pages/insights.py", title="Insights", icon=":material/query_stats:")
upload = st.Page("pages/upload.py", title="Upload", icon=":material/upload_file:")

page = st.navigation([overview, insights, upload])
page.run()
```

**Step 2 — Write pages/overview.py.** Move the filtered dashboard here. The page loads its own data through the shared loader and keeps the same widget keys and reset callback from Parts 2 and 4, so nothing about the session contract changes.

```python
import streamlit as st

from utils.data import load_data

st.header("Overview")
st.caption("Weekly totals across the food centre. Illustrative sample data.")


def reset_filters():
    st.session_state["stall_pick"] = "All stalls"
    st.session_state["week_pick"] = "2026-W01"  # first week label in the sample data


df = load_data()

with st.sidebar:
    st.header("Filters")
    st.button("Reset filters", on_click=reset_filters)
    stall_pick = st.selectbox("Stall", ["All stalls"] + sorted(df["stall"].unique()), key="stall_pick")
    week_pick = st.select_slider(
        "Show weeks from", options=list(df["week"].unique()), value="2026-W01", key="week_pick"
    )

view = df[df["stall"] == stall_pick] if stall_pick != "All stalls" else df
view = view[view["week"] >= week_pick]

m1, m2, m3 = st.columns(3)
m1.metric("Revenue", f"S${view['revenue_sgd'].sum():,.0f}")
m2.metric("Covers", f"{int(view['covers'].sum()):,}")
m3.metric("Avg queue", f"{view['avg_queue_min'].mean():.1f} min")

weekly = view.groupby("week", as_index=False)["revenue_sgd"].sum()
st.line_chart(weekly, x="week", y="revenue_sgd")

st.dataframe(view, use_container_width=True, hide_index=True)
```

**Step 3 — Write pages/insights.py.** The charts and configured table from Part 5 move here and run over the full sample, while Overview owns the filters.

```python
import altair as alt
import streamlit as st

from utils.data import load_data

st.header("Insights")
st.caption("Charts over the full sample. Illustrative sample data.")

df = load_data()

league = (
    df.groupby("stall", as_index=False)["revenue_sgd"]
    .mean()
    .rename(columns={"revenue_sgd": "avg_weekly_revenue"})
)
bar = (
    alt.Chart(league)
    .mark_bar()
    .encode(
        x=alt.X("avg_weekly_revenue:Q", title="Average weekly revenue (S$)"),
        y=alt.Y("stall:N", sort="-x", title="Stall"),
        tooltip=["stall", "avg_weekly_revenue"],
    )
)
st.altair_chart(bar, use_container_width=True)

trend = (
    alt.Chart(df)
    .mark_line(point=True)
    .encode(
        x=alt.X("week:N", sort=None, title="Week"),
        y=alt.Y("revenue_sgd:Q", title="Revenue (S$)"),
        color="stall:N",
        tooltip=["week", "stall", "revenue_sgd"],
    )
)
st.altair_chart(trend, use_container_width=True)

st.dataframe(
    df.sort_values("revenue_sgd", ascending=False),
    use_container_width=True,
    hide_index=True,
    column_config={
        "week": st.column_config.TextColumn("Week"),
        "revenue_sgd": st.column_config.NumberColumn("Revenue", format="S$ %.2f"),
        "covers": st.column_config.NumberColumn("Covers", format="%d"),
        "avg_queue_min": st.column_config.ProgressColumn(
            "Queue", min_value=0.0, max_value=12.0, format="%.1f min"
        ),
    },
)
```

**Step 4 — Write pages/upload.py and check the project tree.** A minimal upload page for now: preview any CSV the viewer picks, or fall back to the sample. Part 7 returns to this file with real validation and a review form. Your project tree should look like this:

```python
import pandas as pd
import streamlit as st

from utils.data import load_data

st.header("Upload")
st.caption("Bring your own weekly sales CSV with the same columns as the sample data.")

uploaded = st.file_uploader("Choose a CSV file", type="csv")

if uploaded is None:
    st.info("No file yet — showing the built-in sample data.")
    df = load_data()
else:
    df = pd.read_csv(uploaded)
    st.success(f"Loaded {uploaded.name}: {len(df)} rows.")

st.dataframe(df, use_container_width=True, hide_index=True)
```

```text
hawker-insights/
├── app.py
├── utils/
│   └── data.py
├── pages/
│   ├── overview.py
│   ├── insights.py
│   └── upload.py
└── data/
    └── hawker_sales.csv
```

```bash
streamlit run app.py
```

## The Verification

Run `streamlit run app.py` from the hawker-insights folder and click through the app.

- The sidebar gains a page switcher listing Overview, Insights, and Upload, with Overview highlighted and shown on load.
- Overview shows the Filters block, three metric cards, the weekly line chart, and the table — the dashboard you already verified in Parts 2 and 4.
- Insights shows the league bars with Tian Tian Chicken Rice on top, the five trend lines, and the currency-formatted table; the address bar updates as you switch pages.
- Upload shows a file uploader with a Browse files control and, before any file is chosen, the 60-row sample table with an info banner above it.
- Set the stall filter on Overview, navigate to Insights and back: the filter is still selected, because st.session_state survives navigation.

No Python handy? The portal → Live Demo has no sandbox sample for this part — the finished Hawker Insights app in the repository is the reference. Compare your build against the behaviour above: three page links, page-specific content, shared session state, and one entrypoint script that stays tiny while the pages do the work.

> **Pitfall Trap — FileNotFoundError: pages/overview.py.** Page paths resolve relative to the entrypoint file, so the classic failure is launching `streamlit run app.py` from the wrong directory — or renaming a folder — and watching the first click on a page link crash with a missing-file error. The fix is structural: start the app from the project root so the relative paths hold, and keep page files where app.py can find them. While you are there, make sure no page imports app.py to reuse its code; importing the entrypoint would re-execute the navigation and the page-config call, so shared logic belongs in utils/ modules instead.

## Where You Are

Hawker Insights is now a structured multipage app with a tiny entrypoint, a pages/ directory, and shared utilities — the shape it will keep for the rest of the series. New features from here on are new pages or upgrades to existing ones, which keeps every change reviewable. Part 7 returns to the Upload page with proper validation and adds a review form, exercising st.form and st.file_uploader. The Main Book's Chapter 9 covers multipage apps and project architecture in depth, including the legacy pages/ directory method and how to structure a production data-app repository.
