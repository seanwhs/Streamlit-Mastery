# Streamlit Mastery — From First Script to Production Data App

A FOSS educational ecosystem for **Streamlit**: a full-length book, a lab-heavy
companion workbook, an eleven-part tutorial series, trainer and student guides,
a client-side playground that makes the rerun model visible, an interactive 3D
Widget Workshop, and a React 19 portal that ties everything together.

> **Draft Edition** — complete and unabridged, published openly for correction
> and remixing. Code is **MIT**; books, guides, slides, diagrams and datasets
> are **CC BY-SA 4.0**.

## What's inside

```
├── app/          Streamlit Playground — a TypeScript simulator of Streamlit's
│                 execution semantics (reruns, session_state, cache_data /
│                 cache_resource) with 6 sample apps + Vitest suite
├── website/      React 19 + Vite + Tailwind + React Router v7 + R3F portal:
│                 reader with search & rigor toggles, downloads, sandboxed
│                 live demo, 3D game, quizzes + mastery tracker, IndexedDB
│                 content library
├── books/        main-book.{docx,pdf} (14 chapters, 102 pages)
│                 companion-workbook.{docx,pdf} (10 labs + answer keys)
├── training/     slide-deck.{pptx,pdf} (34 slides, speaker notes, lab cues)
│                 trainer-guide.{docx,pdf}  student-guide.{docx,pdf}
├── tutorials/    part-00-introduction.md … part-10-deployment.md
├── data/         hawker_sales.csv (illustrative sample data, seed 42)
├── build/        editable sources: chapters, workbook, guides, figures,
│                 design spec, build progress notes
├── scripts/      audit-repo.mjs (gates) · build-content.mjs (portal JSON)
└── .github/      deploy-pages.yml (GitHub Pages CI)
```

## Quick start

```bash
# Portal
cd website && npm install
npm run dev                      # http://localhost:5173

# Playground app (embedded in the portal)
cd app && npm install && npm run dev

# Regenerate portal content from the markdown sources (repo root)
npm run build:content
```

## Gates (run before packaging)

```bash
npm run audit        # license, artifact, schema, lockfile & bundle checks
npm run test:app     # app engine + renderer tests (Vitest)
npm run test:site    # portal unit tests (Vitest + RTL)
npm run build:app    # app → website/public/app (relative base)
npm run build:site   # portal build; VITE_BASE=/streamlit-mastery/ for Pages
npm run e2e          # Playwright smoke (needs: cd website && npx playwright install chromium)
```

## GitHub Pages deployment

`.github/workflows/deploy-pages.yml` audits, tests, builds the app into the
portal, builds the portal with `VITE_BASE=/${{ github.event.repository.name }}/`
and publishes to Pages. `dist/404.html` is generated so SPA routes fall back
correctly on project sites.

## Learning paths

- **Self-paced:** tutorials part 00 → 10, each linked to book chapters and labs W1–W10.
- **Two-day workshop:** trainer guide timetable + slide deck + labs.
- **Reference:** book chapters stand alone — start at the rerun model (Ch 2).

## Author

Sean Wong — Enterprise Architect, AI-Native Full-Stack Developer, and
ACTA-certified Technical Trainer based in Singapore. He works at the
intersection of agentic AI engineering and cybersecurity operations, designing
secure, AI-augmented systems for high-stakes environments. Through training in
Singapore and regulated industries, he helps engineers and technical leaders
move from experimental AI pilots to resilient production systems.

## Licenses

Code: MIT (see `LICENSE`). Books and course materials: CC BY-SA 4.0.
Third-party packages and fonts: `THIRD_PARTY_NOTICES.md`. Media attribution
manifest: `website/public/content/attributions.json`. All sample data is
illustrative. The uploaded source books and reference site were used for
grounding only; nothing was copied from them.
