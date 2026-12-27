Status: Completed 2026-12-26 | Series: Streamlit Mastery | Next: part-06-multipage-apps.md
# Part 5 — Data and Charts

This part upgrades how Hawker Insights presents numbers rather than what it computes. You will add week-over-week deltas to the metric row, replace the built-in line chart with Altair charts you fully control, and configure the table's columns so revenue reads as Singapore dollars and queue times render as progress bars. Budget about 60 minutes.

## The Target

You open the app and the metric row has changed shape: the first card is now "Revenue — 2026-W12", showing S$40,611 with a red downward delta of S$-4,547 against the previous week, while two neighbours show the week's covers and average queue. The Trend tab draws one line per stall with hover tooltips naming the week, stall, and exact revenue, and the new Stall league tab ranks the five stalls by average weekly revenue with Tian Tian Chicken Rice's bar at the top. In the Rows tab, the revenue column prints values like S$14,253.61, the queue column shows proportion-filled progress bars, and the index column is gone. Same data, same filters — a presentation layer that finally looks like a product.

## The Concept

A DataFrame rendered by `st.dataframe` is drawn from Apache Arrow, and `column_config` is a dictionary of display metadata that changes how each column renders without touching the underlying data. A `NumberColumn` can carry a printf-style format such as `"S$ %.2f"`, a `ProgressColumn` draws the value against a min-to-max range, and `hide_index` drops the row numbers for a cleaner sheet. The data frame you pass in stays exactly as pandas built it; configuration is a presentation concern, which is why it lives in the call rather than in the data-prep code.

Altair is a declarative charting library: you describe a mapping from data columns to visual channels and the library builds the chart. Every Altair chart has three ingredients — a DataFrame, a mark that names the visual form such as `mark_line` or `mark_bar`, and encodings that bind columns to channels like `x`, `y`, `color`, and `tooltip`. Each encoding carries a type code: `:N` for nominal categories, `:Q` for quantitative values, and `:T` for real dates. `st.metric` completes the picture with its `delta` argument, which renders a signed second value with a green or red arrow — the standard period-over-period comparison a dashboard reader expects first.

> **Key Concept — Altair charts are declarative: bind columns to channels.** You do not draw points or bars yourself; you declare that `week` belongs on the x channel, `revenue_sgd` on the y channel, and `stall` on the color channel, and Altair constructs the geometry. That is why one encoding line can split the trend into five colour-coded stall lines, and why the type code matters: `week:N` treats each label as a category, while a wrong `:T` asks Altair to parse labels like 2026-W01 as dates.

## The Implementation

**Step 1 — Add week-over-week deltas to the metric row.** Take the last two distinct weeks present in the filtered view and compute their totals; the delta flows into `st.metric` as a signed string and renders with its arrow. Guarding with `len(weeks) >= 2` keeps the app alive when a filter leaves a single week.

**Step 2 — Build the Altair trend chart.** Map week to x as a nominal channel, revenue to y as quantitative, stall to color, and a tooltip triple for hover detail. Pass `use_container_width=True` so the chart fills the tab.

**Step 3 — Add the league bar chart and the configured table.** Group the view to average revenue per stall, sort the bars by the x value, and configure the table columns with currency formatting, an integer format, a progress column capped at twelve minutes, and `hide_index=True`. The complete app.py:

```python
import time

import altair as alt
import streamlit as st

from utils.data import load_data

st.set_page_config(
    page_title="Hawker Insights",
    layout="wide",
)

start = time.perf_counter()
df = load_data()
elapsed = time.perf_counter() - start

stats = st.session_state.setdefault("cache_stats", {"hits": 0, "misses": 0})
if elapsed > 1:
    stats["misses"] += 1
else:
    stats["hits"] += 1

st.title("Hawker Insights")
st.caption("Weekly sales for five stalls at Maxwell Food Centre. Illustrative sample data.")


def reset_filters():
    st.session_state["stall_pick"] = "All stalls"
    st.session_state["week_pick"] = "2026-W01"  # first week label in the sample data


with st.sidebar:
    st.header("Filters")
    st.button("Reset filters", on_click=reset_filters)
    st.button("Clear cached data", on_click=st.cache_data.clear)
    stall_pick = st.selectbox("Stall", ["All stalls"] + sorted(df["stall"].unique()), key="stall_pick")
    week_pick = st.select_slider(
        "Show weeks from", options=list(df["week"].unique()), value="2026-W01", key="week_pick"
    )
    st.caption(f"Cache this session: {stats['hits']} hits, {stats['misses']} misses")

view = df[df["stall"] == stall_pick] if stall_pick != "All stalls" else df
view = view[view["week"] >= week_pick]

weeks = sorted(view["week"].unique())
this_week = weeks[-1]
prev_week = weeks[-2] if len(weeks) >= 2 else weeks[-1]

revenue_now = int(view.loc[view["week"] == this_week, "revenue_sgd"].sum())
revenue_prev = int(view.loc[view["week"] == prev_week, "revenue_sgd"].sum())
covers_now = int(view.loc[view["week"] == this_week, "covers"].sum())
queue_now = view.loc[view["week"] == this_week, "avg_queue_min"].mean()

m1, m2, m3 = st.columns(3)
m1.metric(f"Revenue — {this_week}", f"S${revenue_now:,}", delta=f"S${revenue_now - revenue_prev:,}")
m2.metric("Covers this week", f"{covers_now:,}")
m3.metric("Avg queue this week", f"{queue_now:.1f} min")

tab_trend, tab_league, tab_rows = st.tabs(["Trend", "Stall league", "Rows"])

with tab_trend:
    chart = (
        alt.Chart(view)
        .mark_line(point=True)
        .encode(
            x=alt.X("week:N", sort=None, title="Week"),
            y=alt.Y("revenue_sgd:Q", title="Revenue (S$)"),
            color="stall:N",
            tooltip=["week", "stall", "revenue_sgd"],
        )
    )
    st.altair_chart(chart, use_container_width=True)

with tab_league:
    league = (
        view.groupby("stall", as_index=False)["revenue_sgd"]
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

with tab_rows:
    st.dataframe(
        view.sort_values("revenue_sgd", ascending=False),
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

```bash
streamlit run app.py
```

## The Verification

Run `streamlit run app.py` and check the presentation layer against these points.

- The first metric card reads "Revenue — 2026-W12" with the value S$40,611 and a red delta of S$-4,547, because the final week earns less than 2026-W11.
- The Trend tab shows five colour-coded lines, one per stall, each with twelve points; hovering a point reveals its week, stall, and revenue tooltip.
- The Stall league tab shows horizontal bars sorted longest-first, with Tian Tian Chicken Rice at the top at roughly S$9,900 average weekly revenue.
- The Rows tab table has no index column, prints revenue as S$ amounts with two decimals, and draws the queue column as progress bars scaled from 0 to 12 minutes.
- Selecting a single stall collapses the trend to one line and keeps every card, chart, and table cell consistent with the filters.

No Python handy? Open the portal → Live Demo and load the `charts` sample. It renders a bar chart over the same illustrative dataset, with one bar per stall whose relative heights match the league table you just built, and a widget that re-renders the chart when changed. Hover or toggle what the sandbox offers and watch the chart redraw from the same data — the declarative pipeline your Altair code now runs.

> **Pitfall Trap — The chart that renders blank.** The most common Altair failure at this step is encoding the week column as temporal with `week:T`: values like "2026-W01" are ISO week labels, not dates, so the parser produces nothing meaningful and the chart comes back empty or nonsensical. The fix is already in the code — declare `week:N` so each label is treated as an unordered category — and the deeper lesson is to match the type code to the actual dtype. If you ever need true dates on an axis, convert the column with pandas first rather than hoping the encoder guesses.

## Where You Are

Hawker Insights now presents like a real product: period deltas on the cards, tooltips and colour semantics on the charts, and a currency-formatted table under configuration. Everything still lives in one app.py, which is past its comfortable size now that three tabs each carry real logic. Part 6 splits the app into a proper multipage structure with st.Page and st.navigation, moving code into a pages/ directory as it goes. The Main Book covers this material in Chapter 7 on tables, metrics, and DataFrames, and Chapter 8 on chart grammar and when each renderer wins.
