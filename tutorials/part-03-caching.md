Status: Completed 2026-12-26 | Series: Streamlit Mastery | Next: part-04-layout.md
# Part 3 — Caching: Making Loads Instant

Every rerun rereads the CSV, which costs nothing today but would cost seconds against a real database or API. This part introduces Streamlit's two caching decorators, moves data loading into a `utils/data.py` module, and adds a slow-loading demo with cache statistics printed as text so you can watch hits and misses happen. Budget about 45 minutes.

## The Target

You restart the app and the first load pauses about two seconds behind a spinner that reads "Loading hawker sales" — a deliberate stand-in for a slow data source. The sidebar then reports "Cache this session: 0 hits, 1 misses". From the next interaction onward every rerun is instant, the hits counter climbs, and clicking the new "Clear cached data" button forces one more two-second miss before speed returns. Behind the scenes the loading now lives in utils/data.py behind `@st.cache_data`, and both the app and the sidebar display its behaviour out loud, so caching stops being magic and becomes something you can observe.

## The Concept

Caching here means memoization: Streamlit stores the return value of a decorated function keyed by the function's identity and its arguments, and on later calls with the same key it hands back the stored value instead of running the function again. Arguments must be hashable for this to work — a DataFrame passed to a cached function is hashed into a stable signature, which is how two different filtered views can get separate cache entries. The first call is a miss and pays the real cost; every identical call afterwards is a hit and costs microseconds. Cache entries are process-wide, so a hit you earn is shared with every other viewer of the app until the entry is evicted, expires, or is cleared.

Streamlit ships two decorators for two jobs. Use `st.cache_data` for things you compute from input — DataFrames, arrays, query results — because it serialises and returns a fresh copy of the value to each call, so one session filtering a copy never disturbs another. Use `st.cache_resource` for singleton objects you want everyone to share as the same instance — a trained model, a database connection, an API client — and treat those objects as read-only, since there is exactly one of them in the process. Entries can be tuned with arguments such as `ttl` (time to live, in seconds) and `show_spinner`, and you can wipe everything with `st.cache_data.clear()`. Part 8 uses `st.cache_resource` for real; this part builds the `st.cache_data` habit.

> **Key Concept — cache_data hands out copies; cache_resource shares one object.** A cached DataFrame from `st.cache_data` arrives as a private copy, so mutating your copy is safe for other sessions. A resource from `st.cache_resource` is the single shared object itself, so one session's in-place edit would be visible to every session. Data goes through cache_data; models and connections go through cache_resource.

## The Implementation

**Step 1 — Create utils/data.py.** Move loading out of app.py into a small module, because the page scripts you add in Part 6 will need the same loader. The path is built from the module file's location, so it works no matter which directory you launch from, and the two-second sleep simulates a slow source that makes hits and misses visible. The `ttl=300` keeps entries for five minutes, and `show_spinner` sets the text viewers see during a miss.

```python
from pathlib import Path
import time

import pandas as pd
import streamlit as st

DATA_PATH = Path(__file__).resolve().parents[1] / "data" / "hawker_sales.csv"


@st.cache_data(ttl=300, show_spinner="Loading hawker sales")
def load_data() -> pd.DataFrame:
    """Read the sample CSV. The pause stands in for a slow database or API."""
    time.sleep(2)
    return pd.read_csv(DATA_PATH)


@st.cache_data
def weekly_revenue(view: pd.DataFrame) -> pd.DataFrame:
    """Total revenue per week for whatever rows are passed in."""
    return view.groupby("week", as_index=False)["revenue_sgd"].sum()
```

**Step 2 — Time the load and print cache statistics as text.** Wrap the `load_data()` call with a timer and classify each run: anything slower than a second is a miss, anything faster is a hit. The counters live in session state, so each viewer sees their own statistics, printed in the sidebar exactly as they asked the data to behave.

**Step 3 — Clear the cache from the UI.** A second sidebar button calls `st.cache_data.clear()` inside a callback, so you can provoke a miss on demand. The chart call now goes through the cached `weekly_revenue(view)` function, whose argument hashing gives every distinct filter combination its own stored result.

The complete app.py, run from the project root so the `utils` import resolves:

```python
import time

import streamlit as st

from utils.data import load_data, weekly_revenue

st.set_page_config(
    page_title="Hawker Insights",
    layout="wide",
)

st.title("Hawker Insights")
st.caption("Weekly sales for five stalls at Maxwell Food Centre. Illustrative sample data.")


def reset_filters():
    st.session_state["stall_pick"] = "All stalls"
    st.session_state["week_pick"] = "2026-W01"  # first week label in the sample data


def clear_cache():
    st.cache_data.clear()


start = time.perf_counter()
df = load_data()
elapsed = time.perf_counter() - start

stats = st.session_state.setdefault("cache_stats", {"hits": 0, "misses": 0})
if elapsed > 1:
    stats["misses"] += 1
else:
    stats["hits"] += 1

st.sidebar.header("Filters")
st.sidebar.button("Reset filters", on_click=reset_filters)
st.sidebar.button("Clear cached data", on_click=clear_cache)
stall_pick = st.sidebar.selectbox("Stall", ["All stalls"] + sorted(df["stall"].unique()), key="stall_pick")
week_pick = st.sidebar.select_slider(
    "Show weeks from", options=list(df["week"].unique()), value="2026-W01", key="week_pick"
)
st.sidebar.write(f"Cache this session: {stats['hits']} hits, {stats['misses']} misses")

view = df[df["stall"] == stall_pick] if stall_pick != "All stalls" else df
view = view[view["week"] >= week_pick]

st.subheader(f"Weekly revenue — {stall_pick}")
st.line_chart(weekly_revenue(view), x="week", y="revenue_sgd")

st.subheader("Filtered weekly sales")
st.dataframe(view, use_container_width=True)
```

```bash
streamlit run app.py
```

## The Verification

Run `streamlit run app.py` from the hawker-insights folder and step through these observations.

- The very first load shows the spinner text "Loading hawker sales" for roughly two seconds, then the sidebar prints "Cache this session: 0 hits, 1 misses".
- Change any widget: the page redraws with no spinner, the line loads instantly, and the sidebar now shows 1 hit and 1 miss.
- Click "Clear cached data", then change a widget again: the two-second spinner returns once and the miss count climbs to 2.
- Each new filter combination computes the weekly chart once; returning to a combination you used before redraws instantly, because `weekly_revenue` has that view cached.
- Open a second browser tab on the same app and interact there: both sessions enjoy the same process-wide cache, even though each sidebar prints its own per-session statistics.

No Python handy? Open the portal → Live Demo and load the `caching` sample. Its first run visibly lags and logs a miss; every later interaction is immediate and logs hits; its invalidate control wipes the cache so the next run is slow again. The sandbox prints its own hit/miss statistics as text, exactly like the sidebar counters you just built.

> **Pitfall Trap — The poisoned cache.** The fastest way to break caching is to store mutable data with the wrong decorator: wrap the loader in `st.cache_resource`, then let any session sort or filter the DataFrame in place, and every session now sees the scrambled order because a resource is one shared object. The fix is structural — keep data in `st.cache_data`, which returns a private copy per call, and reserve `st.cache_resource` for models and connections. The second habit to unlearn is mutating a DataFrame argument inside a cached function; recompute and return a new frame instead, and the cache key stays honest.

## Where You Are

Hawker Insights now loads once, hits the cache thereafter, and can prove both facts on screen with counters and a clear-cache control. The layout is still a plain stack of elements flowing down the page, which is fine for one chart but not for a dashboard. Part 4 organises the page: a real sidebar container, a row of metric cards, tabs, and an expander. The Main Book's Chapter 5 covers caching in full, including invalidation strategies and the decision tree for cache_data versus cache_resource.
