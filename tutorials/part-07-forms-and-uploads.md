Status: Completed 2026-12-26 | Series: Streamlit Mastery | Next: part-08-machine-learning.md
# Part 7 — Forms and File Uploads

This part finishes the Upload page properly: a validated CSV upload with clear error, warning, and success feedback, plus a review form that collects stall ratings without triggering a rerun on every widget move. You will learn how `st.form` batches interactions, how `st.file_uploader` hands you a file, and how to validate untrusted input before it reaches your charts. Budget about 60 minutes.

## The Target

You open the Upload page and drop in a broken CSV — one with the covers column renamed — and the app answers with a red banner naming the missing column instead of a traceback, refusing to render garbage. Uploading a correct copy of hawker_sales.csv earns a green success banner reporting 60 rows, and the table below switches to your file. Below that sits a Leave a review form: moving the rating slider inside the form changes nothing on screen, and only the "Submit review" button triggers a rerun, saving the review into a session table with a toast to confirm. A colleague testing the page gets the same guardrails, because validation is now part of the app, not part of your vigilance.

## The Concept

`st.form` is a batching container: widgets inside it do not trigger reruns as you touch them, and nothing executes until the viewer presses the `st.form_submit_button` inside the same form. That single submit triggers one rerun, during which all the form's current values are available. Forms exist because some interactions are naturally multi-field — a review needs a stall, a rating, and a comment before any of it means anything — and one deliberate submit beats six accidental reruns. The behaviour difference from Part 2 is stark and worth stating plainly: outside a form, every widget change reruns; inside a form, only the submit button does.

`st.file_uploader` returns an UploadedFile object with a name and a readable file body, or None when the viewer has not chosen a file yet — which is why the page must guard with `if uploaded is None` before reading. Treat uploaded files as untrusted input: check the columns you require exist, check the values you depend on are present, and report failures through Streamlit's feedback elements — `st.error` for fatal problems, `st.warning` for recoverable ones, `st.success` for good news, and `st.toast` for a brief confirmation that fades. `st.stop()` halts the script immediately, which keeps the rest of the page from rendering half-validated data.

> **Key Concept — Forms batch; validate before you trust.** A form turns several widget edits into exactly one rerun at submit time, so partial states never reach your logic. An upload is user input like any other, so verify shape and contents — required columns, usable values — and refuse loudly on failure. The pattern to internalise: guard the None, validate the columns, clean the rows, then celebrate with a success message.

## The Implementation

**Step 1 — Replace pages/upload.py with the validated version.** The new page guards the None case, reads the upload inside a try block, checks a set of required columns, drops blank rows with a warning, and uses `st.stop()` after fatal errors so nothing renders from bad data. A one-line `sed` command later in the Verification creates a deliberately broken file to test the error path.

**Step 2 — Add the review form.** The form holds a stall selectbox, a rating slider, a comment box, and the submit button; on submit it appends the review to a `reviews` list in session state and shows a toast. Reviews live for the session only — persistence is a Part 10 concern, not a Part 7 one.

The complete pages/upload.py:

```python
import pandas as pd
import streamlit as st

from utils.data import load_data

REQUIRED_COLUMNS = {"week", "stall", "hawker_centre", "covers", "revenue_sgd", "avg_queue_min"}

st.header("Upload")
st.caption("Bring your own weekly sales CSV, or leave a review of a stall. Illustrative sample data.")

uploaded = st.file_uploader("Choose a CSV file", type="csv")

if uploaded is None:
    st.info("No file yet — showing the built-in sample data.")
    df = load_data()
else:
    try:
        df = pd.read_csv(uploaded)
    except UnicodeDecodeError:
        st.error("That file is not readable as UTF-8 text. Export it as plain CSV and try again.")
        st.stop()

    missing = REQUIRED_COLUMNS - set(df.columns)
    if missing:
        st.error(f"Missing required columns: {', '.join(sorted(missing))}")
        st.stop()

    blank_rows = df["covers"].isna().sum() + df["revenue_sgd"].isna().sum()
    if blank_rows:
        st.warning(f"{blank_rows} rows have blank covers or revenue and were dropped.")
        df = df.dropna(subset=["covers", "revenue_sgd"])

    if df.empty:
        st.error("No usable rows left after validation — nothing to show.")
        st.stop()

    st.success(f"Loaded {uploaded.name}: {len(df)} rows, all required columns present.")

st.dataframe(df, use_container_width=True, hide_index=True)

st.divider()
st.subheader("Leave a review")

with st.form("review_form"):
    stall_name = st.selectbox("Stall", sorted(load_data()["stall"].unique()))
    rating = st.slider("Rating", 1, 5, 4)
    comment = st.text_area("Comment")
    submitted = st.form_submit_button("Submit review")

if submitted:
    reviews = st.session_state.setdefault("reviews", [])
    reviews.append({"stall": stall_name, "rating": rating, "comment": comment})
    st.toast("Review saved — thank you!")

reviews = st.session_state.get("reviews", [])
st.write(f"{len(reviews)} review(s) this session")
if reviews:
    st.dataframe(pd.DataFrame(reviews), use_container_width=True, hide_index=True)
else:
    st.write("Reviews you submit appear here until your session ends.")
```

```bash
streamlit run app.py
sed 's/covers/covers_x/' data/hawker_sales.csv > bad_columns.csv
```

## The Verification

Run `streamlit run app.py`, open the Upload page, and work through these checks in order.

- With no file chosen, the page shows the info banner, the uploader, and the 60-row sample table.
- Upload bad_columns.csv: a red banner names the missing column ("Missing required columns: covers") and no table renders below it — the `st.stop()` worked.
- Upload the original hawker_sales.csv: a green success banner reports "60 rows, all required columns present", and the table shows your file.
- Drag the rating slider inside the form: nothing else on the page redraws, proving form widgets do not trigger reruns.
- Click "Submit review": a toast appears, the count line increments, and the review table gains one row; a second submit adds a second row.
- Open the app in a fresh browser tab and check the Upload page: the reviews list is empty there, because session state belongs to each session.

No Python handy? The portal → Live Demo has no sandbox sample for this part — the finished Hawker Insights app in the repository is the reference. The behaviours to compare are the validation banners for a bad file, the silent form that reacts only to its submit button, and the per-session review table that starts empty in every new tab.

> **Pitfall Trap — The form that seems frozen.** The most common failure at this step is treating form widgets like ordinary ones: you drop a live chart under a slider that sits inside the form, drag the slider, and nothing redraws — because inside `st.form`, widget changes deliberately do not trigger reruns until `st.form_submit_button` is pressed. Fix it by design, not by luck: keep inputs that should update the page live outside the form, and reserve the form for multi-field submissions where one rerun at the end is exactly what you want. If you need the slider's value immediately after submit, read it right after the `if submitted:` guard, where it is guaranteed current.

## Where You Are

The Upload page now behaves like a small production component: it refuses malformed files with named errors, cleans recoverable ones with warnings, accepts reviews in a single deliberate submit, and reports every outcome through Streamlit's feedback elements. Hawker Insights can display and collect, but it cannot yet predict anything — the data is on screen, not in a model. Part 8 adds a machine-learning page that trains a small RandomForestRegressor on demand, stores it in session state, and turns it into a prediction form. The Main Book's Chapter 10 covers forms, validation patterns, and file uploads in full, including defensive habits for untrusted input.
