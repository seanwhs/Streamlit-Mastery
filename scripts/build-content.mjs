#!/usr/bin/env node
/**
 * Content pipeline for the Streamlit Mastery portal.
 * - Parses the book chapters, workbook, tutorial series and training
 *   guides into website/public/content/docs.json
 * - Copies book figures to public/content/figs/
 * - Writes quiz-bank.json, downloads.json and attributions.json
 * Run from repo root:  node scripts/build-content.mjs
 * MIT licensed.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname);
const OUT = join(ROOT, "website", "public", "content");
mkdirSync(join(OUT, "figs"), { recursive: true });

const read = (p) => readFileSync(join(ROOT, p), "utf8");
const words = (text) => text.split(/\s+/).filter(Boolean).length;

/** Split markdown into sections on H1 or H2 boundaries (level param). */
function splitSections(md, level) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const marker = level === 1 ? /^#\s+(?!#)/ : /^##\s+(?!#)/;
  const sections = [];
  let current = { title: "Introduction", body: [] };
  let started = false;
  for (const line of lines) {
    if (marker.test(line)) {
      if (started || sections.length > 0 || current.body.join("").trim()) {
        sections.push({ ...current, body: current.body.join("\n") });
      }
      current = { title: line.replace(level === 1 ? /^#\s+/ : /^##\s+/, "").trim(), body: [] };
      started = true;
    } else {
      current.body.push(line);
    }
  }
  sections.push({ ...current, body: current.body.join("\n") });
  return sections.filter((s) => s.body.trim() || s.title !== "Introduction");
}

/** Slugify a heading into a stable section id. */
const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "section";

const docs = [];
const now = new Date().toISOString();

// ── Main Book: 14 chapters → 14 sections in one doc ─────────────────
{
  const chapters = [];
  for (let i = 1; i <= 14; i += 1) {
    const file = `build/chapters/ch${String(i).padStart(2, "0")}.md`;
    chapters.push(read(file));
  }
  const sections = chapters.map((ch, idx) => {
    const title = /^#\s+(.+)$/m.exec(ch)?.[1] ?? `Chapter ${idx + 1}`;
    return { id: `ch-${String(idx + 1).padStart(2, "0")}`, title, blocksMd: ch };
  });
  const totalWords = chapters.reduce((acc, ch) => acc + words(ch), 0);
  docs.push({
    id: "main-book",
    kind: "book",
    title: "Main Book — Streamlit Mastery",
    subtitle: "From First Script to Production Data App · 14 chapters",
    words: totalWords,
    license: "CC BY-SA 4.0",
    banner: "Draft Edition",
    sections: sections.map((s) => ({ id: s.id, title: s.title, md: s.blocksMd })),
  });
}

// ── Companion Workbook: H1 parts as sections ────────────────────────
{
  const md = read("build/training-content/companion-workbook.md");
  const title = /^#\s+(.+)$/m.exec(md)?.[1] ?? "Companion Workbook";
  const sections = splitSections(md, 1).map((s) => ({
    id: slug(s.title),
    title: s.title,
    md: `# ${s.title}\n\n${s.body}`,
  }));
  docs.push({
    id: "companion-workbook",
    kind: "workbook",
    title: "Companion Workbook — Streamlit Mastery",
    subtitle: title,
    words: words(md),
    license: "CC BY-SA 4.0",
    banner: "Draft Edition",
    sections,
  });
}

// ── Trainer + Student guides ────────────────────────────────────────
for (const [file, id, kind] of [
  ["build/training-content/trainer-guide.md", "trainer-guide", "guide"],
  ["build/training-content/student-guide.md", "student-guide", "guide"],
]) {
  const md = read(file);
  const title = /^#\s+(.+)$/m.exec(md)?.[1] ?? id;
  const sections = splitSections(md, 1).map((s) => ({
    id: slug(s.title),
    title: s.title,
    md: `# ${s.title}\n\n${s.body}`,
  }));
  docs.push({
    id,
    kind,
    title,
    subtitle: "Training material · Draft Edition",
    words: words(md),
    license: "CC BY-SA 4.0",
    sections,
  });
}

// ── Tutorial series: one doc per part, H2 rhythm sections ───────────
const tutorialFiles = [
  "part-00-introduction.md",
  "part-01-your-first-app.md",
  "part-02-widgets-and-state.md",
  "part-03-caching.md",
  "part-04-layout.md",
  "part-05-data-and-charts.md",
  "part-06-multipage-apps.md",
  "part-07-forms-and-uploads.md",
  "part-08-machine-learning.md",
  "part-09-chatbots.md",
  "part-10-deployment.md",
];
for (const file of tutorialFiles) {
  const md = read(join("tutorials", file));
  const banner = /^Status:.*$/m.exec(md)?.[0] ?? "";
  const title = /^#\s+(.+)$/m.exec(md)?.[1] ?? file;
  const body = md.replace(/^Status:.*$/m, "").trim();
  const sections = splitSections(body, 2).map((s) => ({
    id: slug(s.title),
    title: s.title,
    md: s.title === "Introduction" ? s.body : `## ${s.title}\n\n${s.body}`,
  }));
  const partId = file.replace(/\.md$/, "");
  docs.push({
    id: partId,
    kind: "tutorial",
    title,
    subtitle: "Tutorial series · Draft Edition",
    words: words(md),
    license: "CC BY-SA 4.0",
    banner: banner.replace(/^Status:\s*/, "").replace(/\s*\|\s*Series:.*$/, ""),
    sections,
  });
}

writeFileSync(
  join(OUT, "docs.json"),
  JSON.stringify(
    {
      generatedAt: now,
      generator: "scripts/build-content.mjs",
      docs: docs.map((d) => {
        const { sections, ...rest } = d;
        return {
          ...rest,
          sections: sections.map(({ id, title, md }) => ({ id, title, md })),
        };
      }),
    },
    null,
    2,
  ),
);
console.log(`docs.json: ${docs.length} docs, ${docs.reduce((a, d) => a + d.words, 0)} words`);

// Reader blocks: the portal parses section markdown client-side; keep
// docs.json lean (markdown strings) and let markdown.tsx do the work.

// ── Figures ──────────────────────────────────────────────────────────
if (existsSync(join(ROOT, "build", "art"))) {
  cpSync(join(ROOT, "build", "art"), join(OUT, "figs"), { recursive: true });
  console.log("figures copied to content/figs/");
}

// ── Quiz bank: every item has answer + rationale (audit-enforced) ────
const q = (id, type, prompt, options, answer, rationale, difficulty, rigor) => ({
  id,
  type,
  prompt,
  options,
  answer,
  rationale,
  difficulty,
  rigor,
});
const quizBank = {
  generatedAt: now,
  quizzes: [
    {
      id: "quiz-execution",
      title: "The Rerun Execution Model",
      moduleId: "ch02",
      questions: [
        q("re1", "mcq", "What happens when a user moves a slider?", [
          "Only the slider redraws",
          "The whole app.py script re-executes top to bottom",
          "Nothing until the user presses Enter",
          "A background worker patches the page",
        ], 1, "One interaction = one full rerun: Streamlit re-runs the script and redraws from stored state.", "easy", "Applied"),
        q("re2", "truefalse", "A plain local variable keeps its value across reruns.", ["true", "false"], 1, "Local variables are recreated on every run; only st.session_state persists.", "easy", "Applied"),
        q("re3", "mcq", "Why is module-level code risky in Streamlit?", [
          "It never executes",
          "It runs again on every rerun, hiding heavy work in the loop",
          "It only runs for the first visitor",
          "It blocks widgets from rendering",
        ], 1, "The script is re-executed per interaction, so module-level heavy code repeats on every rerun — cache it or move it into functions.", "medium", "Analytical"),
        q("re4", "mcq", "Two users open your app at once. What do they share?", [
          "One shared script run",
          "session_state and nothing else",
          "Everything, including caches",
          "Nothing — each browser session gets its own run and state",
        ], 3, "Sessions are isolated per browser; caches are shared across sessions, but session_state is not.", "medium", "Analytical"),
      ],
    },
    {
      id: "quiz-state",
      title: "Widgets & Session State",
      moduleId: "ch04",
      questions: [
        q("st1", "mcq", "A counter button increments once but displays reset to 1 every click. What is the classic cause?", [
          "The button is broken",
          "count = count + 1 runs but a top-of-script count = 0 re-initializes it each rerun",
          "Caching is enabled",
          "The browser blocks JavaScript",
        ], 1, "Unconditional re-initialization at the top of the script wipes state on every rerun; guard it with an if-missing check.", "medium", "Applied"),
        q("st2", "truefalse", "st.button returns True only during the run triggered by the click.", ["true", "false"], 0, "Buttons are transient: true for that run, then they reset to false.", "easy", "Applied"),
        q("st3", "mcq", "Where do widget values live between reruns?", [
          "In the browser's URL",
          "In st.session_state under the widget's key",
          "In a global database",
          "Nowhere — widgets reset every run",
        ], 1, "Widget state is session state keyed by the widget key; defaults fill in on first appearance.", "easy", "Analytical"),
        q("st4", "mcq", "Which callback signature is correct?", [
          "st.button(on_click=increment, args=(5,))",
          "st.button(onclick=increment)",
          "st.button(callback=increment)",
          "st.button(run=increment)",
        ], 0, "on_click accepts a function plus args/kwargs, mirroring the Streamlit API.", "medium", "Applied"),
      ],
    },
    {
      id: "quiz-caching",
      title: "Caching",
      moduleId: "ch05",
      questions: [
        q("ca1", "mcq", "Which decorator for a trained scikit-learn model?", [
          "@st.cache_data",
          "@st.cache_resource",
          "Both are identical",
          "None — models cannot be cached",
        ], 1, "Models are shared resources: cache_resource stores the object itself; cache_data would try to copy/pickle it.", "easy", "Applied"),
        q("ca2", "mcq", "What does st.cache_data return on a hit?", [
          "The exact stored object",
          "A fresh copy of the stored value",
          "A promise that must be awaited",
          "A reference counted pointer",
        ], 1, "cache_data copies on every hit, so mutating the returned value cannot poison the cache.", "medium", "Analytical"),
        q("ca3", "truefalse", "Changing a function's arguments changes the cache key.", ["true", "false"], 0, "Arguments are hashed into the key; different args = different cache entry.", "easy", "Applied"),
        q("ca4", "mcq", "A dashboard shows stale numbers after a data refresh. Which pitfall fits?", [
          "ttl is too long",
          "In-place mutation of a cached DataFrame",
          "Reruns are disabled",
          "PyArrow is missing",
        ], 1, "Mutating a cached return in place poisons the stored copy — use .copy() and let cache_data hand out fresh copies.", "hard", "Deep-Dive"),
      ],
    },
    {
      id: "quiz-layout",
      title: "Layout & Data",
      moduleId: "ch06",
      questions: [
        q("la1", "mcq", "st.columns(2) returns…", [
          "A list of two containers you can use with `with`",
          "A boolean",
          "A DataFrame",
          "An HTML string",
        ], 0, "Columns are container objects; place elements inside each to build the grid.", "easy", "Applied"),
        q("la2", "truefalse", "Elements drawn before st.columns appear in the sidebar by default.", ["true", "false"], 1, "Only st.sidebar moves elements to the sidebar; columns stay in the main area.", "easy", "Applied"),
        q("la3", "mcq", "Which call renders an interactive, sortable DataFrame table?", [
          "st.table",
          "st.dataframe",
          "st.write_json",
          "st.markdown",
        ], 1, "st.dataframe gives an interactive Arrow-backed grid; st.table is static.", "easy", "Analytical"),
        q("la4", "mcq", "st.metric('Revenue', 'S$461k', '+47%') shows…", [
          "A sparkline",
          "A label, a big value and a delta indicator",
          "An editable input",
          "A chart",
        ], 1, "Metric = label + value + optional delta with direction.", "easy", "Applied"),
      ],
    },
    {
      id: "quiz-ml-chat",
      title: "ML Workflows & Chatbots",
      moduleId: "ch11-ch12",
      questions: [
        q("ml1", "mcq", "Where should the Train button store the fitted model?", [
          "In a global variable",
          "In st.session_state",
          "In a pickle file committed to git",
          "In the URL",
        ], 1, "Session state keeps the model alive across reruns for this user without touching disk or globals.", "medium", "Applied"),
        q("ml2", "mcq", "Which pattern keeps chat history across reruns?", [
          "Re-reading the transcript from disk each time",
          "A list in st.session_state rendered before st.chat_input",
          "Printing to the console",
          "st.cache_data",
        ], 1, "History lives in session state; the transcript loop redraws it on every run.", "medium", "Applied"),
        q("ml3", "truefalse", "st.write_stream accepts a generator and renders chunks as they arrive.", ["true", "false"], 0, "That is the streaming surface for LLM-style replies.", "easy", "Applied"),
        q("ml4", "mcq", "Which guardrail belongs in a production chat app?", [
          "Hardcode the provider API key for speed",
          "Cap input length and load keys from st.secrets",
          "Trust every user prompt",
          "Store transcripts in the git repo",
        ], 1, "Secrets belong in the secrets store; input caps bound cost and abuse.", "medium", "Deep-Dive"),
      ],
    },
    {
      id: "quiz-ship",
      title: "Testing & Deployment",
      moduleId: "ch13-ch14",
      questions: [
        q("dp1", "mcq", "Which framework runs Streamlit apps headlessly in tests?", [
          "PyTest-Streamlit",
          "streamlit.testing.v1.AppTest",
          "Selenium is the only way",
          "st.test()",
        ], 1, "AppTest executes the script and inspects widgets/elements without a browser.", "medium", "Analytical"),
        q("dp2", "mcq", "In a Dockerfile for Streamlit you must…", [
          "EXPOSE 8501 and bind the server to 0.0.0.0",
          "EXPOSE 80 and use HTTPS inside the container",
          "Run with --server.headless=false",
          "Mount secrets.toml into the image",
        ], 0, "The container must listen on the exposed port and accept external connections; secrets stay out of the image.", "hard", "Deep-Dive"),
        q("dp3", "truefalse", "secrets.toml should be committed so deploys are reproducible.", ["true", "false"], 1, "Secrets are pasted into the platform's secret store and gitignored locally.", "easy", "Applied"),
        q("dp4", "mcq", "A rerun feels slow. What is the first thing to measure?", [
          "Network latency to the moon",
          "Which functions re-execute per rerun (instrument with time.perf_counter) and whether caches are hitting",
          "The browser's font rendering",
          "The number of commits in git",
        ], 1, "Profile the rerun path first; cache misses and un-cached heavy loaders dominate.", "medium", "Analytical"),
      ],
    },
  ],
};
writeFileSync(join(OUT, "quiz-bank.json"), JSON.stringify(quizBank, null, 2));
console.log(`quiz-bank.json: ${quizBank.quizzes.length} quizzes, ${quizBank.quizzes.reduce((a, qz) => a + qz.questions.length, 0)} questions`);

// ── Downloads manifest (mirrors the files copied at packaging time) ──
writeFileSync(
  join(OUT, "downloads.json"),
  JSON.stringify(
    {
      generatedAt: now,
      license: "CC BY-SA 4.0 (docs), MIT (code)",
      downloads: [
        { target: "books/main-book.pdf", title: "Main Book (PDF)", kind: "book" },
        { target: "books/main-book.docx", title: "Main Book (DOCX)", kind: "book" },
        { target: "books/companion-workbook.pdf", title: "Companion Workbook (PDF)", kind: "workbook" },
        { target: "books/companion-workbook.docx", title: "Companion Workbook (DOCX)", kind: "workbook" },
        { target: "training/slide-deck.pptx", title: "Slide Deck (PPTX)", kind: "training" },
        { target: "training/slide-deck.pdf", title: "Slide Deck (PDF)", kind: "training" },
        { target: "training/trainer-guide.pdf", title: "Trainer Guide (PDF)", kind: "training" },
        { target: "training/trainer-guide.docx", title: "Trainer Guide (DOCX)", kind: "training" },
        { target: "training/student-guide.pdf", title: "Student Guide (PDF)", kind: "training" },
        { target: "training/student-guide.docx", title: "Student Guide (DOCX)", kind: "training" },
      ],
    },
    null,
    2,
  ),
);
console.log("downloads.json written");

// ── Attributions manifest for diagrams/media/sample data ─────────────
writeFileSync(
  join(OUT, "attributions.json"),
  JSON.stringify(
    {
      project: "Streamlit Mastery — From First Script to Production Data App",
      generatedAt: now,
      policy: {
        code: "MIT License (see LICENSE)",
        docsAndMedia: "CC BY-SA 4.0 (books, guides, slides, diagrams, cartoons)",
        note: "All figures, cartoons and datasets in this project are original synthetic works created for this course; they are not copied from third-party sources.",
      },
      figures: {
        generator: "matplotlib (scripts/render_figures.py)",
        license: "CC BY-SA 4.0",
        items: [
          "fig-why-streamlit-cartoon", "fig-positioning", "fig-execution-model",
          "fig-session-state", "fig-cache-decision", "fig-cache-cartoon",
          "fig-layout-anatomy", "fig-architecture", "fig-ml-workflow",
          "fig-chat-flow", "fig-deploy-topology",
        ],
        fonts: ["DejaVu Sans (Bitstream Vera license via matplotlib)"],
      },
      sampleData: {
        file: "data/hawker_sales.csv",
        license: "CC BY-SA 4.0",
        note: "Illustrative sample data — synthetic Singapore hawker-centre revenue figures (seeded RNG), not real business records.",
      },
      referenceSite: {
        source: "Sample Web Site.zip (uploaded reference)",
        use: "Layout and navigation inspiration only; scraper artifacts (hts-cache, *.whtt, cdn-cgi) were stripped and no content was copied.",
      },
      embeddedApp: {
        name: "Streamlit Playground",
        location: "website/public/app/",
        license: "MIT",
      },
    },
    null,
    2,
  ),
);
console.log("attributions.json written");
