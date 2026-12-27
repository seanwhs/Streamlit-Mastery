import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import Loading from "./Loading";
import RigorToggles from "./reader/RigorToggles";
import { useDocs, findDoc } from "../lib/content";
import type { Block } from "../lib/content";
import { blockText, figureUrl, highlight, inline, parseMarkdown } from "../lib/markdown";
import { useRigor } from "../lib/rigor";
import { markVisited } from "../lib/storage";

function BlockView({ block }: { block: Block }): JSX.Element {
  switch (block.type) {
    case "heading":
      return block.level === 2 ? (
        <h2 id={slug(block.text)}>{block.text}</h2>
      ) : (
        <h3 id={slug(block.text)}>{block.text}</h3>
      );
    case "paragraph":
      return <p>{inline(block.text)}</p>;
    case "quote":
      return (
        <div className="my-4 rounded-card border-l-4 border-accent bg-accent-soft p-4">
          <p className="text-sm font-bold uppercase tracking-wide text-accent">
            {block.label}
          </p>
          <p className="mt-1 text-[15px] leading-relaxed text-ink">
            {inline(block.text)}
          </p>
        </div>
      );
    case "code":
      return (
        <figure className="no-print my-4">
          <pre>
            <code>{highlight(block.text)}</code>
          </pre>
          <figcaption className="mt-1 text-right text-xs italic text-sub">
            {block.lang}
          </figcaption>
        </figure>
      );
    case "table":
      return (
        <div className="my-4 overflow-x-auto">
          <table>
            <thead>
              <tr>
                {block.header.map((h) => (
                  <th key={h}>{inline(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci}>{inline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "figure":
      return (
        <figure className="my-6">
          <img
            src={figureUrl(block.id)}
            alt={block.caption}
            loading="lazy"
            className="mx-auto max-w-full rounded-card border border-line"
          />
          <figcaption className="mt-2 text-center text-sm italic text-sub">
            {block.caption}
          </figcaption>
        </figure>
      );
    case "list":
      return (
        <ul className="my-3 list-disc space-y-1 pl-6 text-[15.5px] text-ink">
          {block.items.map((item, i) => (
            <li key={i}>{inline(item)}</li>
          ))}
        </ul>
      );
  }
}

export function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export default function ReaderView({ docId }: { docId: string }): JSX.Element {
  const { docs, loading, error } = useDocs();
  const [rigor, setRigor] = useRigor();
  const [query, setQuery] = useState("");
  const doc = findDoc(docs, docId);

  useEffect(() => {
    if (doc) markVisited(doc.id);
    if (doc) document.title = `${doc.title} — Streamlit Mastery`;
  }, [doc]);

  const visible = useMemo(() => {
    if (!doc) return [];
    const q = query.trim().toLowerCase();
    return doc.sections.map((section) => {
      const blocks = parseMarkdown(section.md);
      return {
        ...section,
        blocks: blocks.filter((block) => {
          if (block.type === "paragraph" && block.rigor && !rigor[block.rigor]) {
            return false;
          }
          if (q && !blockText(block).toLowerCase().includes(q)) return false;
          return true;
        }),
      };
    });
  }, [doc, query, rigor]);

  if (loading) return <Loading label="Loading the library…" />;
  if (error) {
    return (
      <Card className="border-bad">
        <p className="font-semibold text-bad">Content failed to load: {error}</p>
        <p className="mt-2 text-sm text-sub">
          The reader needs <code>content/docs.json</code> — run{" "}
          <code>npm run build:content</code> in the repository root, then rebuild.
        </p>
      </Card>
    );
  }
  if (!doc) {
    return (
      <Card>
        <p className="font-semibold">No document with id “{docId}”.</p>
        <p className="mt-2 text-sm text-sub">
          Try the reader index: <Link className="text-accent underline" to="/read/main-book">Main Book</Link>
          {" · "}
          <Link className="text-accent underline" to="/tutorials">Tutorials</Link>
        </p>
      </Card>
    );
  }

  const toc = visible.filter((s) => s.blocks.some((b) => b.type === "heading")).map((s) => s.title);

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside className="no-print lg:sticky lg:top-20 lg:self-start">
        <Badge variant="muted">{doc.kind}</Badge>
        <h2 className="mt-2 text-sm font-bold uppercase tracking-wide text-sub">
          On this page
        </h2>
        <nav aria-label="Table of contents" className="mt-2 space-y-1 text-sm">
          {toc.map((t) => (
            <a key={t} href={`#${slug(t)}`} className="block text-sub hover:text-accent">
              {t}
            </a>
          ))}
        </nav>
        <div className="mt-4 space-y-3 border-t border-line pt-4">
          <RigorToggles state={rigor} onChange={setRigor} />
          <div>
            <label htmlFor="reader-search" className="text-xs font-semibold uppercase tracking-wide text-sub">
              Search this document
            </label>
            <input
              id="reader-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. cache_resource"
              className="mt-1 h-9 w-full rounded-lg border border-line px-3 text-sm focus:border-accent focus:outline-none"
            />
            {query && (
              <p className="mt-1 text-xs text-sub">
                Showing only matching paragraphs in {visible.length} sections.
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              Print / PDF
            </Button>
          </div>
        </div>
      </aside>
      <article className="reader-body min-w-0 max-w-3xl">
        <header className="mb-6 border-b border-line pb-4">
          <p className="text-sm font-semibold uppercase tracking-wide text-accent">
            {doc.subtitle}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-ink">{doc.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-sub">
            <Badge>{doc.words.toLocaleString("en-SG")} words</Badge>
            <Badge variant="good">{doc.license}</Badge>
            {doc.banner && <Badge variant="warm">{doc.banner}</Badge>}
            <Badge variant="muted">Draft Edition</Badge>
          </p>
        </header>
        {visible.map((section) => (
          <section key={section.id} className={section.blocks.length === 0 ? "hidden" : undefined}>
            {!section.blocks.some(
              (b) => b.type === "heading" && b.level === 2 && b.text === section.title,
            ) && <h2 id={slug(section.title)}>{section.title}</h2>}
            {section.blocks.map((block, i) => (
              <BlockView key={i} block={block} />
            ))}
          </section>
        ))}
      </article>
    </div>
  );
}
