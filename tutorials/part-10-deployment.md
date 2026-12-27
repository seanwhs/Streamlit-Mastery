Status: Completed 2026-12-26 | Series: Streamlit Mastery | Next: none — you finished the series
# Part 10 — Deployment

The final part takes Hawker Insights from your laptop to an address colleagues can open. You will pin dependencies in a requirements.txt, theme the app through .streamlit/config.toml, wire the caption to st.secrets with a safe fallback, build a Docker image, and publish to Streamlit Community Cloud, closing with a hardening checklist. Budget about 50 minutes.

## The Target

You hand a colleague a link and the app just works. On your machine, a fresh terminal can rebuild everything with one `pip install -r requirements.txt`, the app opens with a warm cream-and-red theme instead of Streamlit's default, and the Overview caption comes from a secrets file that was never committed. A Docker image built from the repo serves the identical app on port 8501 from a clean container, and the same repo deployed on Streamlit Community Cloud redeploys itself every time you push a commit. The hardening checklist at the end of this part is the handover document: what to pin, what to keep secret, and what to check before strangers arrive.

## The Concept

Deployment is the twelve-factor idea applied to a data app: the same code runs in different environments — laptop, container, cloud — and each environment supplies its own configuration. Three layers carry that configuration in this stack. `requirements.txt` pins the dependency versions so every environment installs the same runtime, and it must list every top-level import the app makes, because the cloud only installs what you declare. `.streamlit/config.toml` holds app-wide settings such as the theme, safe to commit. `st.secrets` holds credentials and deployment-specific text: locally they live in `.streamlit/secrets.toml`, which you keep out of version control, and on Streamlit Community Cloud you paste the same TOML into the app's settings instead — the code reads `st.secrets` the same way in both places.

Two runtime facts finish the mental model. First, a containerised Streamlit server must bind to 0.0.0.0 rather than localhost, or nothing outside the container can reach the port, which is why the Dockerfile passes `--server.address=0.0.0.0`. Second, Community Cloud builds the app from your Git repository: it installs requirements.txt, runs the main file you name, and redeploys on every push, so the repository becomes the single source of truth for what is running. Deployment is not a new app to build — it is packaging discipline applied to the app you have.

> **Key Concept — Same code, different environment; every environment declares its own configuration.** Dependencies live in requirements.txt, appearance in config.toml, and secrets in st.secrets — never in code, never in Git, never inside the Docker image. A file that runs on your laptop proves nothing until a clean environment can install, configure, and launch it from the repository alone.

## The Implementation

**Step 1 — Pin the dependencies.** Create requirements.txt at the project root listing every top-level import the finished app uses, with the version floors this series tested against.

```text
streamlit>=1.41,<2
pandas>=2.2
altair>=5.4
scikit-learn>=1.5
```

**Step 2 — Theme the app with .streamlit/config.toml.** Create a .streamlit folder with a config.toml that gives Hawker Insights its hawker-stall palette; Streamlit applies it on the next rerun without any code change.

```text
[theme]
base = "light"
primaryColor = "#D7263D"
backgroundColor = "#FFF8F0"
secondaryBackgroundColor = "#FFE8D6"
textColor = "#201A18"
```

**Step 3 — Read the welcome note from st.secrets with a fallback.** Add a local secrets file and make the Overview caption use it when present. Put the following in .streamlit/secrets.toml, then swap the caption line at the top of pages/overview.py for the snippet below it.

```text
[app]
welcome_note = "Welcome back! Every figure on this page is illustrative sample data."
```

```python
try:
    welcome_note = st.secrets["app"]["welcome_note"]
except (FileNotFoundError, KeyError):
    welcome_note = "Every figure on this page is illustrative sample data."
st.caption(welcome_note)
```

Because the code falls back gracefully, the app runs with or without a secrets file — and then you keep that file out of Git with a .gitignore at the project root.

```text
.venv/
__pycache__/
.streamlit/secrets.toml
```

**Step 4 — Write the Dockerfile.** The image installs the pinned requirements first, then copies only what the app needs — note that config.toml ships but secrets.toml does not, since production secrets belong to the runtime environment, not the image.

```bash
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py .
COPY utils/ utils/
COPY pages/ pages/
COPY data/ data/
COPY .streamlit/config.toml .streamlit/config.toml

EXPOSE 8501

ENTRYPOINT ["streamlit", "run", "app.py", "--server.address=0.0.0.0", "--server.port=8501"]
```

```bash
docker build -t hawker-insights .
docker run --rm -p 8501:8501 hawker-insights
```

**Step 5 — Deploy to Streamlit Community Cloud.** Push the repository — app.py, utils/, pages/, data/, requirements.txt, and .streamlit/config.toml, but never secrets.toml — to a public GitHub repo. Sign in at share.streamlit.io with your GitHub account, choose "New app", select the repository and branch, and set the main file path to app.py. Open "Advanced settings" and paste the same TOML shape as your local secrets.toml into the secrets box, then click Deploy. The app appears on a public URL within a few minutes, and every later push to the branch triggers a fresh build automatically.

**Step 6 — Walk the hardening checklist before you share the link.** Read it as a pre-flight sequence, and keep the Main Book's Chapter 14 within reach for the reasoning behind each line.

- Every top-level import appears in requirements.txt, and versions are pinned with floors.
- No secrets in Git, in the Docker image, or in code; only st.secrets reads them, and .streamlit/secrets.toml is git-ignored.
- The container binds 0.0.0.0 and nothing else listens on the port you expose.
- The app sits behind TLS in production — Community Cloud provides it; a self-hosted deployment puts a reverse proxy in front.
- Upload size is capped with server.maxUploadSize if the Upload page faces people you do not know.
- An authentication layer stands in front of anything internal, since Community Cloud apps are public by default.
- The cache-clearing button is removed or restricted, and cached loaders carry a ttl, so a public app cannot be pushed into unlimited refits.

## The Verification

Run `streamlit run app.py` locally first, then repeat the look inside the container.

- The app opens with the themed palette: a warm cream background, the red primary colour on buttons, and the softer sidebar tint from config.toml.
- The Overview caption reads "Welcome back! Every figure on this page is illustrative sample data." while the local secrets file exists; delete the file and the caption falls back to its default sentence after a rerun.
- `docker run --rm -p 8501:8501 hawker-insights` starts cleanly, and http://localhost:8501 serves the same themed app from the container.
- `curl -I http://localhost:8501` returns an HTTP 200, and a second container on `-p 8502:8501` runs alongside the first.
- On Community Cloud, the deployed URL loads the same five pages, the theme carried over, and a push of a trivial commit triggers a rebuild you can watch in the app's manage view.

> **Pitfall Trap — It worked locally, and the cloud throws ModuleNotFoundError.** The most common deployment failure is an undeclared dependency: scikit-learn was installed by hand months ago, so the app runs on your laptop, but Community Cloud installs only what requirements.txt lists and the Predict revenue page dies with `ModuleNotFoundError: No module named 'sklearn'`. The fix is to audit every top-level import in app.py, utils/, and pages/, list each one in requirements.txt, and redeploy. Its container cousin is an unreachable app caused by a missing `--server.address=0.0.0.0` — inside a container, localhost binds to the container itself, which no browser outside can open.

## Where You Are

The series is complete: Hawker Insights grew from a two-line hello world into a themed, multipage, machine-learning-enabled, chat-ready app, and it now runs from a pinned, containerised, secrets-managed repository that anyone with the link can open. You have the full path in your hands — rerun model, session state, caching, layout, charts, routing, forms, ML, chat, deployment — each verified on screen rather than taken on trust. For depth, the Main Book's Chapter 13 extends this ending into debugging, testing, and performance, and Chapter 14 into security patterns; the Companion Workbook's labs W1 through W10 give every one of these skills a hands-on encore.
