Status: Completed 2026-12-26 | Series: Streamlit Mastery | Next: part-10-deployment.md
# Part 9 — Chatbots

This part gives Hawker Insights a conversational surface: an Assistant page with a chat input, a persistent transcript, and a rule-based hawker assistant that answers questions about the sample sales. You will build the classic chat loop with `st.chat_message` and `st.chat_input`, keep history in session state, and stream the reply word by word with `st.write_stream` — no external model, no API key, no cost. Budget about 60 minutes.

## The Target

You open the new Assistant page and a greeting bubble is already waiting. Type "which stall earns the most" and your question appears as a chat bubble while the answer streams in word by word: Tian Tian Chicken Rice leads, at about S$118,791 over the twelve weeks. Ask "which week was busiest" and the reply names 2026-W11 with about 5,115 covers; ask "where is the queue shortest" and it points to Mama Veggie Delight at roughly 5.5 minutes. Type something the rules do not recognise and the assistant honestly explains what it can answer instead of pretending. Every message you have sent stays in the transcript across reruns and page switches, exactly like the model and filters before it.

## The Concept

A chat app is a transcript loop, and every piece of it maps onto what you already know. The transcript is a list of dictionaries — each with a role of "user" or "assistant" and a content string — stored in `st.session_state` so it survives the rerun that every message causes. Rendering walks that list and draws each entry inside an `st.chat_message(role)` block; `st.chat_input` sits at the bottom and returns the typed text only on submit, or None otherwise, which is why the handling code sits behind `if prompt:`. The loop is therefore: render what exists, read the input, append the user's message, compute and append the assistant's reply, and let the rerun draw the longer transcript.

Streaming is presentation, not intelligence: `st.write_stream` accepts a generator and renders each chunk as it arrives, which is how the reply acquires the word-by-word feel of a hosted language model. The assistant itself here is deliberately deterministic — a rule-based function that matches question patterns against known keywords and computes its answers from the DataFrame with the pandas you already use. That mock-assistant pattern matters beyond the demo: it gives you the full chat UX with zero cost and perfectly reproducible answers, and it is the honest fallback whenever a real LLM backend is unavailable, unaffordable, or simply not needed. Swapping `answer()` for a model call later changes one function, not the interface.

> **Key Concept — A chat app is a transcript loop: store, render, append.** The transcript lives once, in `st.session_state`, and each rerun redraws it from scratch before handling any new input. `st.chat_input` yields text on submit, `st.write_stream` renders a generator chunk by chunk, and the final streamed text must be appended back into the transcript so the next rerun can redraw it. State carries the conversation; the widget just feeds it.

## The Implementation

**Step 1 — Write utils/assistant.py with the rule-based brain.** The function answers a handful of question patterns from the sample data and falls back politely; the second function is the generator that `st.write_stream` consumes. Greeting matching checks the first word, so a question containing "this" never triggers the hello branch.

```python
import pandas as pd


def answer(question: str, df: pd.DataFrame) -> str:
    """Rule-based replies over the sample data. No external model, no network."""
    q = question.lower()
    first_word = q.split(" ")[0] if q else ""

    if first_word in {"hi", "hello", "hey"}:
        return (
            "Hello! I am the Hawker Insights assistant. Ask me things like: "
            "which stall earns the most, which week was busiest, or where the queue is shortest."
        )

    if "week" in q and "busiest" in q:
        by_week = df.groupby("week")["covers"].sum()
        return (
            f"The busiest week was {by_week.idxmax()} with about {int(by_week.max()):,} covers "
            "across all five stalls."
        )

    if "most" in q and ("revenue" in q or "earn" in q or "sales" in q):
        totals = df.groupby("stall")["revenue_sgd"].sum().sort_values(ascending=False)
        return (
            f"Over the twelve weeks, {totals.index[0]} leads with about S${totals.iloc[0]:,.0f} "
            "in total revenue. Remember this is illustrative sample data."
        )

    if "busiest" in q or "covers" in q or "crowd" in q:
        by_covers = df.groupby("stall")["covers"].sum()
        return (
            f"{by_covers.idxmax()} served the most covers — about {int(by_covers.max()):,} plates "
            "across the twelve weeks in the sample."
        )

    if "queue" in q or "wait" in q:
        queues = df.groupby("stall")["avg_queue_min"].mean().sort_values()
        return (
            f"{queues.index[0]} has the shortest average queue at about {queues.iloc[0]:.1f} minutes, "
            f"while {queues.index[-1]} is the longest at {queues.iloc[-1]:.1f} minutes."
        )

    return (
        "I am a rule-based demo assistant, so I only recognise a few question patterns. "
        "Try asking: which stall earns the most, which week was busiest, or where the queue is shortest."
    )


def stream_reply(text: str):
    """Yield the reply word by word, the way a streamed model response feels."""
    for word in text.split(" "):
        yield word + " "
```

**Step 2 — Write pages/assistant.py around the chat loop.** Seed the transcript once, render it, then handle any submitted prompt: append the user bubble, stream the reply into an assistant bubble, and store the full streamed text back into the transcript.

**Step 3 — Register the page in app.py.** Add the Assistant page between Predict revenue and Upload; the entrypoint otherwise stays untouched.

```python
import streamlit as st

from utils.assistant import answer, stream_reply
from utils.data import load_data

st.header("Ask the hawker assistant")
st.caption("A rule-based demo assistant over the sample sales. No external model or API key is involved.")

df = load_data()

if "messages" not in st.session_state:
    st.session_state["messages"] = [
        {"role": "assistant", "content": "Hello! Ask me about revenue, covers, or queues at Maxwell Food Centre."}
    ]

for message in st.session_state["messages"]:
    with st.chat_message(message["role"]):
        st.write(message["content"])

prompt = st.chat_input("Ask about the stalls")

if prompt:
    st.session_state["messages"].append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.write(prompt)

    with st.chat_message("assistant"):
        reply_text = st.write_stream(stream_reply(answer(prompt, df)))

    st.session_state["messages"].append({"role": "assistant", "content": reply_text})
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
assistant = st.Page("pages/assistant.py", title="Assistant", icon=":material/forum:")
upload = st.Page("pages/upload.py", title="Upload", icon=":material/upload_file:")

page = st.navigation([overview, insights, predict, assistant, upload])
page.run()
```

```bash
streamlit run app.py
```

## The Verification

Run `streamlit run app.py`, open the Assistant page, and hold a short conversation.

- The page opens with one assistant greeting bubble and a chat input at the bottom.
- Type "which stall earns the most": your question renders as a user bubble, and the reply streams in word by word, naming Tian Tian Chicken Rice at about S$118,791.
- Ask "which week was busiest": the reply names 2026-W11 with about 5,115 covers across all five stalls.
- Ask "where is the queue shortest": the reply names Mama Veggie Delight at about 5.5 minutes and Tian Tian Chicken Rice as the longest at about 8.8 minutes.
- Type nonsense such as "tell me about the weather": the assistant replies with its honest fallback listing the patterns it knows.
- Navigate to Overview and back: the full transcript is still rendered, because every message was appended to session state.

No Python handy? Open the portal → Live Demo and load the `chat` sample. Type any message and the mock assistant answers deterministically, streaming its reply chunk by chunk into the transcript; earlier messages remain above it as you continue. Reset the sandbox state and the transcript clears — the same session-scoped lifetime your messages now have.

> **Pitfall Trap — The transcript that forgets, or talks twice.** Both classic failures come from mishandling the transcript list. If you keep it in a plain local variable instead of `st.session_state`, the list is rebuilt empty on the rerun that every message triggers, and each reply seems to erase the conversation. The duplication bug comes from appending inside the render loop or appending the streamed reply before `st.write_stream` finishes; the fix is the discipline shown here — append the user message once at submit, let `write_stream` return the final text, and append exactly that string to session state at the end of the handler.

## Where You Are

Hawker Insights is functionally complete: dashboards, uploads, predictions, and a chat assistant, all sharing one session state and one utils module. The assistant's answers come from rules, so the same interface is ready for a real model call whenever a backend is justified. Part 10 is the ship-it step: pinning dependencies, theming, secrets, Docker, and Streamlit Community Cloud. The Main Book's Chapter 12 covers chatbots and LLM apps in depth, including streaming from real model APIs, guardrails, and cost awareness.
