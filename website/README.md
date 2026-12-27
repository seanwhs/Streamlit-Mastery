# website/ — Streamlit Mastery portal

React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui-style primitives +
React Router v7 + React Three Fiber. This is the only web surface of the
project — no plain HTML/JS pages anywhere in the tree.

## Pages

| Route | What it does |
| --- | --- |
| `/` | Hero with lazy-loaded 3D scene (static fallback when WebGL is off) |
| `/read/:docId` | Reader for all 15 docs — TOC, search, persisted rigor toggles (Applied / Analytical / Deep-Dive), syntax-highlighted code, print styling |
| `/tutorials` | Tutorial series index |
| `/training` | Downloads for every PDF / DOCX / PPTX |
| `/live-demo` | The built playground (`public/app/`) in a sandboxed iframe with Reset / Sandbox State, View Source / Open Tutorial Step, Full-screen, offline banner |
| `/game` | 3D Widget Workshop (R3F) with a flat 2D fallback — never an infinite spinner |
| `/assessments` | Quiz bank (24 items, every one has answer + rationale) + localStorage mastery tracker with JSON export/import/reset |
| `/library` | Drag-and-drop uploader: MIME/size validation, IndexedDB persistence, JSON manifest export/import, safe removal |
| `*` | 404 fallback (`dist/404.html` keeps this working on GitHub Pages) |

## Content pipeline

`npm run build:content` (repo root) converts the markdown sources in
`build/` + `tutorials/` into `public/content/docs.json`, `quiz-bank.json`,
`downloads.json`, `attributions.json` and copies figures into
`public/content/figs/`. Run it whenever the manuscripts change.

## Local verification (GitHub Pages parity)

```bash
VITE_BASE=/streamlit-mastery/ npm run build
npx serve dist -s          # SPA fallback like GitHub Pages project sites
# open http://localhost:3000/streamlit-mastery/
```

`vite.config.ts` reads `process.env.VITE_BASE ?? "/"` and copies
`dist/index.html` → `dist/404.html` on every build; the router uses
`<BrowserRouter basename={import.meta.env.BASE_URL}>` so deep links resolve
under the project prefix.

## Tests

```bash
npm test      # Vitest + RTL: reader filters/search/rigor, quiz scoring,
              # mastery import/export, uploader validation + IndexedDB round-trip
npm run e2e   # Playwright smoke: route render, 404 fallback, sandbox controls,
              # game canvas/fallback, zero console/page errors
              # (first run: npx playwright install chromium)
```

E2E against the Pages-style build:
`E2E_PREFIX=/streamlit-mastery npx playwright test`.

## Dependencies

Direct dependencies and their licenses are catalogued in the repository-root
`THIRD_PARTY_NOTICES.md`. The 3D stack is `three` + `@react-three/fiber` +
`@react-three/drei` (all MIT); UI primitives use `class-variance-authority` +
`clsx` in shadcn/ui style (no proprietary SDKs anywhere).
