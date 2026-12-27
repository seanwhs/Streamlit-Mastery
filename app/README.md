# Streamlit Playground

The **reference application** of the Streamlit Mastery project: a fully client-side
simulator of Streamlit's execution semantics — reruns, session state, widget
lifecycle, `st.cache_data` / `st.cache_resource` — written in TypeScript with no
runtime dependencies.

It exists so learners can **watch** the execution model behave (the run counter
climbing, cache hit/miss counters, state surviving reruns) without installing
Python — it is the app embedded in the portal's **Live Demo** page and the
verification target of tutorial parts 01–05 and 09.

## Samples ↔ tutorials ↔ book chapters

| Sample id | Tutorial | Book chapter |
| --- | --- | --- |
| `hello` | part-01-your-first-app.md | Ch 3 – Your First Data App |
| `session-state` | part-02-widgets-and-state.md | Ch 4 – Widgets, Session State, Callbacks |
| `caching` | part-03-caching.md | Ch 5 – Caching |
| `layout` | part-04-layout.md | Ch 6 – Layout, Sidebar, Visual Structure |
| `charts` | part-05-data-and-charts.md | Ch 7/8 – Showing Data · Charts |
| `chat` | part-09-chatbots.md | Ch 12 – Chatbots and LLM Apps |

All sample numbers come from `../data/hawker_sales.csv` (illustrative sample
data), aggregated at authoring time.

## Commands

```bash
npm install        # dev tooling only (vite, vitest, typescript, jsdom)
npm run typecheck  # tsc --noEmit
npm test           # vitest run (engine + renderer tests)
npm run dev        # local dev server
npm run build      # production bundle → dist/ (relative asset paths, base "./")
```

The built bundle in `dist/` is copied to `website/public/app/` during packaging
so the portal can embed it in a sandboxed iframe with **Reset / Sandbox State**,
**View Source / Open Tutorial Step** and **Full-screen** controls.

## Layout

```
src/engine/types.ts        # widget + element vocabulary
src/engine/session.ts      # st.session_state equivalent
src/engine/cache.ts        # cache_data (copies) / cache_resource (references) + TTL
src/engine/runtime.ts      # the rerun loop: 1 interaction = 1 full script run
src/engine/sampleApps.ts   # 6 sample apps + deterministic mock chat assistant
src/ui/render.ts           # DOM renderer (sidebar, columns, charts, chat)
src/main.ts                # sample switcher + Reset Sandbox State
tests/*.test.ts            # Vitest: engine semantics + jsdom renderer
```

## License

MIT — see the repository root `LICENSE` and `THIRD_PARTY_NOTICES.md`.
