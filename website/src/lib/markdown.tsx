/**
 * Tiny markdown renderer for the portal reader — purpose-built for the
 * project's own markdown conventions (headings #..###, GFM pipe tables,
 * fenced code, `> **Label — ...**` callout boxes, {{FIG:id|caption}}
 * markers and **[Applied]**-style rigor markers). Inline formatting
 * supports **bold**, *italic* and `code`. MIT licensed.
 */
import type { ReactNode } from "react";
import { baseUrl } from "./content";
import type { Block, RigorLevel } from "./content";

export function parseMarkdown(md: string): Block[] {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  const RIGOR = /^\*\*\[(Applied|Analytical|Deep-Dive)\]\*\*\s*/;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("```")) {
      const lang = line.slice(3).trim() || "text";
      const buf: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith("```")) {
        buf.push(lines[i]);
        i += 1;
      }
      i += 1; // closing fence
      blocks.push({ type: "code", lang, text: buf.join("\n") });
      continue;
    }

    const fig = /^\{\{FIG:([a-z0-9-]+)\|([^}]+)\}\}\s*$/.exec(line);
    if (fig) {
      blocks.push({ type: "figure", id: fig[1], caption: fig[2] });
      i += 1;
      continue;
    }

    const hm = /^(#{1,3})\s+(.*)$/.exec(line);
    if (hm) {
      if (hm[1].length === 1) {
        // H1 is the document title, rendered by the reader chrome
        i += 1;
        continue;
      }
      blocks.push({
        type: "heading",
        level: hm[1].length === 2 ? 2 : 3,
        text: hm[2],
      });
      i += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        buf.push(lines[i].slice(2));
        i += 1;
      }
      const text = buf.join(" ").trim();
      // **Label — Title.** body → label shown as the box kicker, title kept bold in the body
      const lm = /^\*\*([^*]+?)\s*[—–-]\s*(.+?)\*\*\s*(.*)$/.exec(text);
      if (lm) {
        blocks.push({ type: "quote", label: lm[1].trim(), text: `**${lm[2].trim()}** ${lm[3].trim()}` });
      } else {
        const lm2 = /^\*\*([^*]+?)\s*[—–-]\s*(.*)$/.exec(text);
        blocks.push({
          type: "quote",
          label: lm2 ? lm2[1].trim() : "Note",
          text: lm2 ? lm2[2].trim() : text,
        });
      }
      continue;
    }

    if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]*\|[\s:|-]*$/.test(lines[i + 1])) {
      const splitRow = (row: string): string[] =>
        row.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
      const header = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|")) {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: "table", header, rows });
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    if (line.trim() === "") {
      i += 1;
      continue;
    }

    // paragraph: gather consecutive plain lines
    const buf: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].startsWith("```") &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith(">") &&
      !/^\{\{FIG:/.test(lines[i]) &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i])
    ) {
      buf.push(lines[i].trim());
      i += 1;
    }
    const raw = buf.join(" ");
    const rm = RIGOR.exec(raw);
    blocks.push({
      type: "paragraph",
      text: rm ? raw.slice(rm[0].length) : raw,
      rigor: rm ? (rm[1] as RigorLevel) : undefined,
    });
  }
  return blocks;
}

export function rigorLevels(blocks: Block[]): RigorLevel[] {
  const levels = new Set<RigorLevel>();
  for (const b of blocks) {
    if (b.type === "paragraph" && b.rigor) levels.add(b.rigor);
  }
  return Array.from(levels);
}

export function blockText(block: Block): string {
  switch (block.type) {
    case "heading":
    case "paragraph":
      return block.text;
    case "quote":
      return `${block.label} ${block.text}`;
    case "code":
      return block.text;
    case "table":
      return [block.header.join(" "), ...block.rows.map((r) => r.join(" "))].join(" ");
    case "figure":
      return block.caption;
    case "list":
      return block.items.join(" ");
  }
}

/** Inline **bold** / *italic* / `code` renderer. */
export function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) {
      out.push(<strong key={key++}>{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith("`")) {
      out.push(<code key={key++}>{tok.slice(1, -1)}</code>);
    } else {
      out.push(<em key={key++}>{tok.slice(1, -1)}</em>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const KEYWORDS =
  /\b(import|from|as|def|class|return|if|elif|else|for|while|in|not|and|or|with|try|except|finally|raise|pass|lambda|None|True|False|await|async|yield|FROM|RUN|CMD|COPY|WORKDIR|EXPOSE|ENV|HEALTHCHECK)\b/g;

/** Lightweight, dependency-free syntax highlighter for teaching code. */
export function highlight(code: string): ReactNode[] {
  const lines = code.split("\n");
  return lines.map((line, i) => {
    const nodes: ReactNode[] = [];
    const commentIdx = line.indexOf("#");
    const [head, comment] =
      commentIdx >= 0 ? [line.slice(0, commentIdx), line.slice(commentIdx)] : [line, null];
    let last = 0;
    let m: RegExpExecArray | null;
    KEYWORDS.lastIndex = 0;
    while ((m = KEYWORDS.exec(head)) !== null) {
      if (m.index > last) nodes.push(head.slice(last, m.index));
      nodes.push(
        <span key={`k${i}-${m.index}`} className="text-[#7fd4f0] font-semibold">
          {m[0]}
        </span>,
      );
      last = m.index + m[0].length;
    }
    if (last < head.length) nodes.push(head.slice(last));
    if (comment !== null) {
      nodes.push(
        <span key={`c${i}`} className="text-[#8fa8bd] italic">
          {comment}
        </span>,
      );
    }
    nodes.push("\n");
    return <span key={i}>{nodes}</span>;
  });
}

export function figureUrl(id: string): string {
  return `${baseUrl()}content/figs/${id}.png`;
}
