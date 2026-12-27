Status: Completed 2026-12-26 | Series: Streamlit Mastery | Next: part-09-chatbots.md
# Part 8 — Machine Learning

Hawker Insights can now show and collect data; this part teaches it to predict. You will add a Predict revenue page with a Train model button that fits a small scikit-learn RandomForestRegressor on the sample sales, reports its mean absolute error as a metric card, and serves single predictions from viewer inputs — all with the model stored in session state. Budget about 75 minutes, including the scikit-learn install.

## The Target

You open the new "Predict revenue" page and see one primary button on an empty page. Clicking "Train model" fits a model on 45 of the 60 sample rows and tests it on the remaining 15: a metric card appears reading "Model MAE (test set)" with about S$1,509 and a grey note that this is roughly 20% of average weekly revenue. Below it, a prediction form waits — pick Tian Tian Chicken Rice, keep the defaults of 900 covers and a 7.0-minute queue, press "Predict revenue", and the app answers with about S$7,434 for the week. Every later prediction is instant and never retrains, because the fitted model lives in your session state, surviving page navigation until your session ends.

## The Concept

A machine-learning workflow has a train/serve split: training fits a model to historical data once, while serving applies the fitted model to new inputs, over and over. Training is expensive and should run only when someone asks; serving is cheap and should never refit. In Streamlit the rerun model makes this split a design decision you must make explicitly — a model built with plain module-level code would refit on every interaction, so this app puts training behind a button callback and stores the fitted model in `st.session_state`. Session state means one trained model per viewer session; if you wanted one shared, app-wide model you would use `st.cache_resource` instead, exactly as Part 3 foreshadowed.

Two small pieces of vocabulary make the page's code readable. A RandomForestRegressor is an ensemble of decision trees that each predict a value; averaging many slightly different trees usually predicts better than one tree, and scikit-learn is the library that provides it. One-hot encoding turns a category column like stall into one binary column per category, because models need numbers — but the columns the model saw at training time must match exactly what it receives at predict time, which is why the prediction row is reindexed against the stored training columns. Mean absolute error (MAE) is the average size of the model's misses in the units of the target, here Singapore dollars per week, and smaller is better.

> **Key Concept — Train once on demand, serve from state, align features at predict time.** Training runs only behind the button callback; the fitted model and its feature columns live in `st.session_state` and are reused on every rerun. When predicting, build a one-row DataFrame, one-hot encode it, and reindex it to the exact training columns — a mismatched column list is the silent bug of one-hot workflows.

## The Implementation

**Step 1 — Install scikit-learn and add the page to the navigation.** Fit the library into the same venv as before, then edit app.py to declare the new page between Insights and Upload.

```bash
python -m pip install scikit-learn
```

```python
import streamlit as st

st.set_page_config(
    page_title="Hawker Insights",
    layout="wide",
)

overview = st.Page("pages/overview.py", title="Overview", icon=":material/home:", default=True)
insights = st.Page("pages/insights.py", title="Insights", icon=":material/query_stats:")
predict = st.Page("pages/predict.py", title="Predict revenue", icon=":material/model_training:")
upload = st.Page("pages/upload.py", title="Upload", icon=":material/upload_file:")

page = st.navigation([overview, insights, predict, upload])
page.run()
```

**Step 2 — Write pages/predict.py with the training callback.** The callback loads data itself because callbacks execute before the rerun, so nothing from the page body exists yet at callback time. It one-hot encodes stall, splits with a fixed random seed so results are reproducible, fits the forest, and stores everything the serving path needs in session state. Before the first training, the page stops gracefully with an info banner.

**Step 3 — Add the serving form.** Three inputs feed a one-row DataFrame that is encoded and reindexed to the stored training columns before `model.predict`. The complete pages/predict.py:

```python
import pandas as pd
import streamlit as st
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

from utils.data import load_data

st.header("Predict revenue")
st.caption("Train a small model on the sample sales, then predict a week's revenue. Illustrative sample data.")


def train_model():
    df = load_data()  # callbacks run before the rerun, so load inside the callback
    features = pd.get_dummies(df[["covers", "avg_queue_min", "stall"]], columns=["stall"])
    target = df["revenue_sgd"]
    X_train, X_test, y_train, y_test = train_test_split(
        features, target, test_size=0.25, random_state=42
    )
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)
    st.session_state["model"] = model
    st.session_state["feature_columns"] = list(features.columns)
    st.session_state["mae"] = float(mean_absolute_error(y_test, predictions))
    st.session_state["train_rows"] = len(X_train)
    st.session_state["test_rows"] = len(X_test)


st.button("Train model", on_click=train_model, type="primary")

if "model" not in st.session_state:
    st.info("No model yet. Click Train model to fit a RandomForestRegressor on the 60 sample rows.")
    st.stop()

mae = st.session_state["mae"]
avg_revenue = load_data()["revenue_sgd"].mean()
st.metric(
    "Model MAE (test set)",
    f"S${mae:,.0f}",
    delta=f"{mae / avg_revenue:.0%} of average weekly revenue",
    delta_color="off",
)
st.write(f"Trained on {st.session_state['train_rows']} rows, tested on {st.session_state['test_rows']} rows.")

st.divider()
st.subheader("Predict a stall's weekly revenue")

stall_pick = st.selectbox("Stall", sorted(load_data()["stall"].unique()), key="predict_stall")
covers = st.number_input("Expected covers", min_value=0, max_value=2000, value=900, step=10)
queue = st.number_input("Expected average queue (minutes)", min_value=0.0, max_value=15.0, value=7.0, step=0.1)

if st.button("Predict revenue"):
    one_row = pd.DataFrame({"covers": [covers], "avg_queue_min": [queue], "stall": [stall_pick]})
    encoded = pd.get_dummies(one_row, columns=["stall"]).reindex(
        columns=st.session_state["feature_columns"], fill_value=0
    )
    prediction = st.session_state["model"].predict(encoded)[0]
    st.success(f"Predicted weekly revenue for {stall_pick}: S${prediction:,.0f}")
```

```bash
streamlit run app.py
```

## The Verification

Run `streamlit run app.py`, open the "Predict revenue" page, and check each step.

- Before training, the page shows only the primary "Train model" button and an info banner explaining what training will do.
- Click "Train model": a metric card appears reading "Model MAE (test set)" with about S$1,509 and a grey delta line "20% of average weekly revenue", plus "Trained on 45 rows, tested on 15 rows."
- Press "Predict revenue" with the defaults (Tian Tian Chicken Rice, 900 covers, 7.0 minutes): a green banner predicts about S$7,434 for the week.
- Change the stall to Mama Veggie Delight and predict again: the answer updates immediately and the MAE card stays — no retraining happened, and the button click did not wipe the model.
- Navigate to Overview and back to Predict revenue: the metric card is still there, because the model lives in session state for this session.

No Python handy? The portal → Live Demo has no sandbox sample for this part — the finished Hawker Insights app in the repository is the reference. Compare against the behaviour above: the empty pre-training state, the MAE card with its percentage note, reproducible numbers from the fixed random seed, and instant predictions that never refit.

> **Pitfall Trap — The model that retrains on every mouse move.** The tempting shortcut is to fit the model at the top level of the page script: it trains correctly, then repeats the fit on every single rerun — every slider drag and every prediction costs seconds of scikit-learn work. Storing it in a local variable is equally broken, since that variable dies at the end of each run. Fix it the way this page does: train only inside the button's `on_click` callback, store the model, its MAE, and the feature column list in `st.session_state`, and guard the page with `st.stop()` until training has happened once.

## Where You Are

Hawker Insights now has a working train/serve split: one deliberate click fits a reproducible model, the MAE card quantifies its accuracy in dollars, and predictions flow from session state without ever refitting. The app covers dashboards, uploads, and ML — the classic data-app surface. Part 9 adds conversation: a rule-based hawker assistant with a chat interface, streaming replies, and a transcript that persists in session state. The Main Book's Chapter 11 covers machine-learning workflows in depth, including cache_resource for shared models and the batch-versus-single inference question.
