# Third-Party Notices

This repository combines **MIT-licensed code** with **CC BY-SA 4.0 educational
content** (see `LICENSE`). Every direct runtime, build and test dependency of
the two shipped packages (`app/`, `website/`) and the document tooling is
listed below with its license and upstream source. Transitive dependencies of
these packages are governed by their own permissive licenses (MIT / ISC /
BSD-2-Clause / BSD-3-Clause / Apache-2.0 / CC-BY-4.0 as recorded in each
package's `package.json`); none are copyleft, none are proprietary, and the
complete machine-readable tree is available via `npm ls --all` after
`npm install`.

## website/ (React 19 portal)

| Package | Version spec | License (SPDX) | Role | Upstream |
| --- | --- | --- | --- | --- |
| react | ^19.1.0 | MIT | UI runtime | https://github.com/facebook/react |
| react-dom | ^19.1.0 | MIT | DOM renderer | https://github.com/facebook/react |
| react-router-dom | ^7.4.1 | MIT | SPA routing | https://github.com/remix-run/react-router |
| three | ^0.175.0 | MIT | WebGL engine (3D game + hero) | https://github.com/mrdoob/three.js |
| @react-three/fiber | ^9.1.2 | MIT | React renderer for three.js | https://github.com/pmndrs/react-three-fiber |
| @react-three/drei | ^10.0.6 | MIT | 3D helpers (Float, OrbitControls, Html) | https://github.com/pmndrs/drei |
| class-variance-authority | ^0.7.1 | Apache-2.0 | shadcn/ui-style component variants | https://github.com/nextui-org/class-variance-authority |
| clsx | ^2.1.1 | MIT | Conditional class names | https://github.com/lukeed/clsx |

Dev/build/test: typescript ~5.6.3 (Apache-2.0), vite ^6.2.4 (MIT),
@vitejs/plugin-react ^4.3.4 (MIT), tailwindcss ^3.4.17 (MIT), postcss ^8.5.3
(MIT), autoprefixer ^10.4.21 (MIT), vitest ^3.0.5 (MIT), jsdom ^24.1.3 (MIT),
@testing-library/react ^16.3.0 (MIT), @testing-library/jest-dom ^6.6.3 (MIT),
@testing-library/user-event ^14.6.1 (MIT), fake-indexeddb ^6.0.0 (Apache-2.0),
@playwright/test ^1.51.0 (Apache-2.0), @types/react, @types/react-dom,
@types/three, @types/node (MIT).

## app/ (Streamlit Playground)

Build/test tooling only — zero runtime dependencies: typescript ~5.6.3
(Apache-2.0), vite ^6.0.7 (MIT), vitest ^3.0.5 (MIT), jsdom ^24.1.3 (MIT).

## Document tooling (not shipped in the bundles; build-time only)

| Tool | License | Role | Upstream |
| --- | --- | --- | --- |
| docx (npm, 9.x) | MIT | DOCX generation for books/guides | https://github.com/dolanmiu/docx |
| LibreOffice | MPL-2.0 | DOCX/PPTX → PDF conversion | https://www.libreoffice.org |
| python-docx / python-pptx ecosystem | MIT | postcheck inspection | https://github.com/python-openxml |
| matplotlib | BSD-3-Clause | Book figures + cartoons | https://github.com/matplotlib/matplotlib |
| ReportLab (pdf skill checks) | BSD-3-Clause | PDF validation helpers | https://github.com/pyinstaller/reportlab |
| pptxgenjs | MIT | Deck export (via ppt skill) | https://github.com/gitbrent/PptxGenJS |
| playwright | Apache-2.0 | Slide rendering + E2E tests | https://github.com/microsoft/playwright |
| sharp | Apache-2.0 | Slide rasterization | https://github.com/lovell/sharp |

## Fonts & assets

- **Figtree** — Google Fonts, licensed under the SIL Open Font License 1.1
  (https://fonts.google.com/specimen/Figtree). Loaded by the slide deck.
- **JetBrains Mono** — SIL Open Font License 1.1
  (https://www.jetbrains.com/lp/mono/). Loaded by the slide deck.
- **DejaVu Sans / DejaVu Sans Mono** — Bitstream Vera license + Public Domain
  additions (https://dejavu-fonts.github.io). Used by book figures.
- **TailwindCSS CDN** (slides only) — MIT, https://tailwindcss.com.
- All figures, cartoons, icons and datasets inside `build/art/`,
  `data/` and `website/public/content/` are **original synthetic works made
  for this project**, CC BY-SA 4.0 — no third-party artwork is embedded.

## Reference materials (not redistributed)

The uploaded source books (Apress Streamlit titles) and the scraped sample web
site were used for **topical grounding and layout inspiration only**; no text,
images or code from them is copied into this repository. Their scraper
artifacts (`hts-cache/`, `hts-log.txt`, `*.whtt`, `cdn-cgi/`) were stripped
and never entered the tree.

## License compatibility statement

MIT (code) + CC BY-SA 4.0 (docs/media) + permissive third-party packages:
100% of direct dependencies accounted for, zero GPL/AGPL/LGPL or proprietary
SDKs in the dependency tree.
