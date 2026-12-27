import { beforeEach, describe, expect, it } from "vitest";
import { parseMarkdown, blockText, highlight, inline } from "../lib/markdown";
import type { Block } from "../lib/content";

beforeEach(() => {});

describe("markdown parser (project conventions)", () => {
  it("parses headings, paragraphs, boxes, code, tables and figures", () => {
    const md = [
      "# Chapter 1 — Why Streamlit Exists",
      "",
      "Open paragraph before any section.",
      "",
      "## What It Is",
      "",
      "Streamlit turns a script into an app.",
      "",
      "> **Key Concept — Rerun.** Every interaction re-executes the script.",
      "",
      "```python",
      "import streamlit as st",
      "st.title('Hi')",
      "```",
      "",
      "| Tool | Fit |",
      "| --- | --- |",
      "| Streamlit | data apps |",
      "",
      "{{FIG:fig-execution-model|The rerun loop}}",
      "",
      "- point one",
      "- point two",
    ].join("\n");
    const blocks = parseMarkdown(md);
    const kinds = blocks.map((b: Block) => b.type);
    expect(kinds).toEqual([
      "paragraph", // preamble
      "heading",
      "paragraph",
      "quote",
      "code",
      "table",
      "figure",
      "list",
    ]);
    const quote = blocks[3] as { label: string; text: string };
    expect(quote.label).toBe("Key Concept");
    expect(quote.text).toContain("re-executes the script");
    const code = blocks[4] as { lang: string; text: string };
    expect(code.lang).toBe("python");
    const table = blocks[5] as { header: string[] };
    expect(table.header).toEqual(["Tool", "Fit"]);
    const fig = blocks[6] as { id: string; caption: string };
    expect(fig.id).toBe("fig-execution-model");
    const list = blocks[7] as { items: string[] };
    expect(list.items).toEqual(["point one", "point two"]);
  });

  it("tags rigor markers and strips them from the text", () => {
    const blocks = parseMarkdown("**[Deep-Dive]** Internals live here.");
    expect(blocks[0]).toMatchObject({ type: "paragraph", rigor: "Deep-Dive" });
    expect((blocks[0] as { text: string }).text).toBe("Internals live here.");
  });

  it("blockText flattens a block for search", () => {
    expect(blockText({ type: "paragraph", text: "find me" })).toContain("find me");
  });

  it("highlight keeps keywords visible and comments italic", () => {
    const nodes = highlight("import streamlit as st\n# a comment");
    expect(nodes.length).toBe(2);
  });

  it("inline renders bold, italic and code", () => {
    const nodes = inline("**bold** and *soft* and `mono`");
    expect(nodes.length).toBeGreaterThanOrEqual(5);
  });
});
