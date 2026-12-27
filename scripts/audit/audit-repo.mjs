#!/usr/bin/env node
/**
 * Audit gates for the Streamlit Mastery repository (run locally or in CI).
 * Exit 0 = all gates pass; exit 1 = list of failures printed.
 * MIT licensed.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, extname } from "node:path";

const ROOT = process.cwd();
const failures = [];
const pass = (name) => console.log(`  ✓ ${name}`);
const fail = (name, detail) => {
  failures.push(`${name}: ${detail}`);
  console.log(`  ✗ ${name}: ${detail}`);
};

const pkg = (p) => (existsSync(join(ROOT, p)) ? JSON.parse(readFileSync(join(ROOT, p), "utf8")) : null);

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir)) {
    if (["node_modules", "dist", ".git", "test-results", "playwright-report"].includes(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

console.log("\n== FOSS & License Audit ==");
for (const f of ["LICENSE", "THIRD_PARTY_NOTICES.md", "website/public/content/attributions.json"]) {
  if (existsSync(join(ROOT, f))) pass(`${f} present`);
  else fail("license files", `${f} missing`);
}
const notices = existsSync(join(ROOT, "THIRD_PARTY_NOTICES.md"))
  ? readFileSync(join(ROOT, "THIRD_PARTY_NOTICES.md"), "utf8")
  : "";
for (const pkgDir of ["app", "website"]) {
  const p = pkg(`${pkgDir}/package.json`);
  if (!p) continue;
  for (const dep of Object.keys({ ...(p.dependencies ?? {}), ...(p.devDependencies ?? {}) })) {
    const ok = notices.includes(dep);
    if (ok) pass(`${pkgDir}/${dep} in THIRD_PARTY_NOTICES`);
    else fail("FOSS notices", `${pkgDir}/${dep} not catalogued`);
  }
}

console.log("\n== Artifact & Hygiene Audit ==");
const banned = ["hts-cache", "hts-log.txt", "cdn-cgi"];
for (const b of banned) {
  if (existsSync(join(ROOT, b)) || walk(ROOT).some((f) => f.includes(b))) {
    fail("scraper debris", `${b} found`);
  } else pass(`no ${b}`);
}
const markerRe = /\b(TODO|FIXME|TBD|lorem ipsum)\b/;
let markerHits = [];
for (const f of walk(ROOT)) {
  const rel = relative(ROOT, f);
  if (!/\.(md|mjs|js|ts|tsx|json|sh|toml|yml|css|csv|html)$/.test(extname(f))) continue;
  if (rel.startsWith("build/PROGRESS") || rel.includes("audit-repo")) continue; // audit script quotes the markers
  const lines = readFileSync(f, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (markerRe.test(line)) markerHits.push(`${rel}:${i + 1}`);
  });
}
if (markerHits.length === 0) pass("zero TODO/TBD/FIXME markers");
else fail("placeholder markers", markerHits.slice(0, 8).join(", "));
const srcFiles = walk(join(ROOT, "website", "src"));
const nonTs = srcFiles.filter((f) => !/\.(ts|tsx|css|d\.ts)$/.test(f));
if (nonTs.length === 0) pass("website/src is TS/TSX/CSS only");
else fail("portal purity", nonTs.join(", "));
if (!existsSync(join(ROOT, "website", "src", "App.tsx"))) fail("portal", "src/App.tsx missing");
else pass("portal entry present");

console.log("\n== Lockfile & Schema Gate ==");
for (const pkgDir of ["app", "website"]) {
  const p = pkg(`${pkgDir}/package.json`);
  const lock = pkg(`${pkgDir}/package-lock.json`);
  if (!lock) fail("lockfile", `${pkgDir}/package-lock.json missing`);
  else {
    const deps = Object.keys({ ...(p.dependencies ?? {}), ...(p.devDependencies ?? {}) });
    const missing = deps.filter((d) => !lock.packages?.[`${"node_modules/"}${d}`]);
    if (missing.length === 0) pass(`${pkgDir}/package-lock.json parity`);
    else fail("lockfile parity", `${pkgDir}: ${missing.join(", ")}`);
  }
}
const quiz = pkg("website/public/content/quiz-bank.json");
if (!quiz) fail("quiz bank", "quiz-bank.json missing");
else {
  let items = 0;
  let bad = [];
  for (const q of quiz.quizzes ?? []) {
    for (const question of q.questions ?? []) {
      items += 1;
      if (
        typeof question.answer !== "number" ||
        !question.rationale ||
        !Array.isArray(question.options) ||
        question.answer >= question.options.length
      ) {
        bad.push(question.id);
      }
    }
  }
  if (bad.length === 0 && items >= 24) pass(`quiz bank schema (${items} items, all with answer + rationale)`);
  else fail("quiz bank", bad.length ? `bad items: ${bad.join(", ")}` : `only ${items} questions`);
}

console.log("\n== Build & Bundle Budget ==");
const appDist = join(ROOT, "website", "public", "app", "index.html");
if (existsSync(appDist)) pass("embedded app bundle present (website/public/app)");
else fail("embedded app", "website/public/app/index.html missing — run npm run build:app");
const appJs = walk(join(ROOT, "website", "public", "app")).filter((f) => f.endsWith(".js"));
const leaks = [];
for (const f of appJs) {
  const src = readFileSync(f, "utf8");
  if (/src=["']\/(?!\/)/.test(src) || /href=["']\/(?!\/)/.test(src)) leaks.push(relative(ROOT, f));
}
if (appJs.length === 0) fail("embedded app", "no built JS found");
else if (leaks.length === 0) pass("no absolute / asset references in app bundle");
else fail("bundle base", leaks.join(", "));
const siteDist = join(ROOT, "website", "dist");
if (existsSync(join(siteDist, "404.html"))) pass("dist/404.html present");
else fail("404 fallback", "website/dist/404.html missing — run npm run build:site");
const mbPdf = join(ROOT, "books", "main-book.pdf");
if (existsSync(mbPdf) && statSync(mbPdf).size > 500_000) pass("main-book.pdf within expected size");
else fail("books", "main-book.pdf missing or suspiciously small");
for (const f of [
  "books/companion-workbook.pdf",
  "training/slide-deck.pptx",
  "training/slide-deck.pdf",
  "training/trainer-guide.pdf",
  "training/student-guide.pdf",
]) {
  if (existsSync(join(ROOT, f))) pass(f);
  else fail("training artifacts", `${f} missing`);
}

console.log("\n== Word-count Gate (books) ==");
const wc = (dir) =>
  walk(dir)
    .filter((f) => f.endsWith(".md"))
    .reduce((acc, f) => acc + readFileSync(f, "utf8").split(/\s+/).filter(Boolean).length, 0);
const bookWords = wc(join(ROOT, "build", "chapters"));
if (bookWords >= 25_000) pass(`main book ${bookWords.toLocaleString()} words (≥ 25,000)`);
else fail("book depth", `${bookWords} words < 25,000`);

console.log(
  failures.length === 0
    ? "\nALL AUDIT GATES PASS ✅"
    : `\n${failures.length} AUDIT FAILURE(S):\n- ${failures.join("\n- ")}`,
);
process.exit(failures.length === 0 ? 0 : 1);
