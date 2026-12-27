Status: Completed 2026-12-26 | Series: Streamlit Mastery | Next: part-05-data-and-charts.md
# Part 4 — Layout: Sidebar, Columns, and Tabs

With caching in place, this part organises the page like a dashboard instead of a scrolling stack. You will move the filters into a proper sidebar container, add a four-card metric row built from columns, and split the lower page into tabs with an expander holding extra explanation. Budget about 50 minutes.

## The Target

You open the app and the page now reads like an operations summary. The sidebar holds the Filters header, both buttons, the stall dropdown, the week slider, and the cache caption grouped as one panel. The main area opens with four metric cards in a row — Revenue, Covers, Avg queue, and Busiest stall — that recompute as you filter, and below them three tabs separate the revenue trend, the raw rows, and an "About the data" panel whose expander folds away the mechanics. Nothing new is computed that you have not seen before; the win is that every element now sits where a colleague expects to find it.

## The Concept

Layout in Streamlit is containers, not coordinates. The script still runs top to bottom, and each element is appended to whatever container is currently open: the main page by default, the sidebar when you write inside `with st.sidebar:`, or one column of an `st.columns` row that you unpack and write into. A container object like `st.sidebar` or a column is itself a Streamlit element, so it accepts the same calls — `st.metric`, `st.selectbox`, `st.line_chart` — and renders them inside itself. Visual order is therefore execution order: the metric row appears above the tabs because the script writes it above them, and moving code moves the pixels.

The dashboard vocabulary comes from four calls. `st.sidebar` is a context manager that diverts everything inside it into the fixed left panel. `st.columns(4)` returns a list of four column containers you unpack into variables and address individually, giving the metric row its shape. `st.tabs(["A", "B"])` returns one container per label, of which only the selected tab's content shows at a time. `st.expander("Title")` collapses its content behind a toggle, ideal for explanations that not every viewer needs. Together they turn the same elements from Part 3 into a dashboard without changing the data logic by one line.

> **Key Concept — Layout is containers, not coordinates.** You never position an element with pixel values; you place it inside the container that is currently open, and Streamlit stacks contents top to bottom within each container. The sidebar is a container with a fixed home, columns split a row into siblings, and tabs and expanders hide or reveal their own contents. Read the script like a blueprint: what runs first, appears first.

## The Implementation

**Step 1 — Move the filters into a sidebar container.** Replace the `st.sidebar.` prefixed calls with a single `with st.sidebar:` block that opens the container once and writes the header, buttons, widgets, and cache caption inside it. The block runs where the script reaches it, but everything it renders stays in the left panel.

**Step 2 — Build the metric row.** Compute the four summary values from the filtered view, then unpack `st.columns(4)` into four variables and call `st.metric` on each. Formatting does the dashboard work: revenue as S$ with thousands separators, queue time to one decimal.

**Step 3 — Split the lower page into tabs and add an expander.** Unpack three tabs, move the chart and table into the first two, and put the description plus a collapsible explanation in the third. The complete app.py:

```python
import time

import streamlit as st

from utils.data import load_data, weekly_revenue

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

total_revenue = view["revenue_sgd"].sum()
total_covers = int(view["covers"].sum())
avg_queue = view["avg_queue_min"].mean()
busiest_stall = view.groupby("stall")["covers"].sum().idxmax()

m1, m2, m3, m4 = st.columns(4)
m1.metric("Revenue", f"S${total_revenue:,.0f}")
m2.metric("Covers", f"{total_covers:,}")
m3.metric("Avg queue", f"{avg_queue:.1f} min")
m4.metric("Busiest stall", busiest_stall)

tab_trend, tab_rows, tab_about = st.tabs(["Revenue trend", "Rows", "About the data"])

with tab_trend:
    st.line_chart(weekly_revenue(view), x="week", y="revenue_sgd")

with tab_rows:
    st.dataframe(view, use_container_width=True)

with tab_about:
    st.write(
        "Hawker Insights reads one CSV of weekly sales for five stalls at Maxwell "
        "Food Centre: twelve weeks, sixty rows, illustrative sample data."
    )
    with st.expander("How the filters work"):
        st.write(
            "Every widget change reruns this script from the top. load_data() is "
            "cached, so the CSV comes from Streamlit's cache on most runs, and the "
            "metrics and chart recompute from the filtered rows each time."
        )
```

```bash
streamlit run app.py
```

## The Verification

Run `streamlit run app.py` and confirm each of these on your screen.

- All filters and counters live inside the left sidebar panel, topped by the Filters header; the main area holds no filter widgets.
- Four metric cards sit in one row: Revenue, Covers, Avg queue, and Busiest stall — with no filters, the last card reads Tian Tian Chicken Rice.
- Select Ah Hock Fried Kway Teow and slide the start week to 2026-W06: all four cards recompute for that stall's seven weeks, and the sidebar cache caption ticks up a hit.
- The three tabs switch independently; the chart lives under Revenue trend, the sortable table under Rows.
- Under About the data, the expander opens to reveal the filter explanation and collapses again without disturbing the other tabs.

No Python handy? Open the portal → Live Demo and load the `layout` sample. It renders a sandbox page with a sidebar panel on the left, a row of metric cards across the top, and tabbed content beneath; switching tabs swaps the visible panel while the cards stay put. The sample keeps its own widget states, so filters you set in one tab still steer content in another — the same one-script behaviour your app now shows.

> **Pitfall Trap — DuplicateWidgetID: there are multiple widgets with the same key.** The classic layout-stage crash is rendering one widget twice — for example, a selectbox still prefixed `st.sidebar.` somewhere in the script while the same control was already rebuilt inside the `with st.sidebar:` block during the refactor. Streamlit identifies a widget by its element type and auto-generated id, so two instances of the same widget in one run collide and the rerun dies with DuplicateWidgetID. Fix it by deleting the leftover call so each widget exists exactly once, and when the same control legitimately appears in two places, give each an explicit `key` so their identities differ.

## Where You Are

Hawker Insights now has a dashboard skeleton: grouped sidebar, metric row, and tabs that separate trend, rows, and explanation. The numbers are honest but plainly formatted, and the chart is Streamlit's built-in convenience renderer rather than a chart you control. Part 5 upgrades the presentation layer — configured table columns, Altair charts with tooltips, and metric deltas — using the same data and layout you have now. The Main Book's Chapter 6 covers layout in full, including responsive behaviour and the anatomy of a metric row, which is exactly the pattern this part implemented.
