# Build Record — streamlit-mastery (all phases complete)

This file is an internal build-tracking note, not user-facing content.
All phases of the master build spec (SPEC.md) are COMPLETE and verified:

1. Content: Main Book 28,966 words (14 chapters) - Companion Workbook 16,000 words
   (labs W1-W10, 61 checkpoints, D1/D2 debugging challenges, architecture worksheet,
   20-question quiz + full answer keys incl. 70 chapter self-check answers) -
   tutorials part-00..10 (14,604 words) - trainer guide (5,800 w) - student guide (4,608 w).
2. Figures: 11 PNGs in build/art/ (matplotlib, all non-blank, CC BY-SA 4.0).
3. app/: Streamlit Playground (TypeScript, zero runtime deps) - 24/24 Vitest tests,
   tsc clean, built with base "./" into website/public/app/.
4. website/: React 19 + Vite + Tailwind 3.4 + React Router v7 + R3F portal -
   29/29 unit tests (Vitest + RTL + fake-indexeddb), 15/15 Playwright E2E
   (routes, 404 fallback, sandbox controls, game canvas/fallback, zero console errors),
   built with VITE_BASE=/streamlit-mastery/ and dist/404.html emitted.
5. Documents: main-book / companion-workbook / trainer-guide / student-guide
   DOCX (R1 covers, Draft Edition headers/footers, TOC placeholders) + PDFs with
   corrected TOC page numbers; slide-deck.pptx (34 slides, speaker notes, lab cues) + PDF.
6. Infra: README.md, LICENSE (MIT code / CC BY-SA 4.0 docs), THIRD_PARTY_NOTICES.md,
   website/README.md, attributions.json, deploy-pages.yml, scripts/audit/audit-repo.mjs,
   root package.json scripts.
7. Gates: `npm run audit` -> ALL AUDIT GATES PASS (licenses, hygiene, lockfile parity,
   quiz schema, embedded bundle, 404.html, word count >= 25,000).
