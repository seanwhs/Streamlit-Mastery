import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import ReaderView from "../components/ReaderView";
import type { DocsFile } from "../lib/content";

const FIXTURE: DocsFile = {
  generatedAt: "2026-12-27T00:00:00Z",
  docs: [
    {
      id: "doc-fixture",
      kind: "book",
      title: "Fixture Book",
      subtitle: "Testing the reader",
      words: 300,
      license: "CC BY-SA 4.0",
      sections: [
        {
          id: "s1",
          title: "Caching rules",
          md: [
            "## Caching rules",
            "",
            "The cache stores a copy on every hit.",
            "",
            "**[Deep-Dive]** Internals of the hashing layer explained.",
            "",
            "**[Applied]** Do this in your app today.",
          ].join("\n"),
        },
        {
          id: "s2",
          title: "Reruns",
          md: ["## Reruns", "", "Every widget change triggers a rerun."].join("\n"),
        },
      ],
    },
  ],
};

function renderReader(): void {
  render(
    <MemoryRouter>
      <ReaderView docId="doc-fixture" />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(FIXTURE), { status: 200 })),
  );
});

describe("ReaderView", () => {
  it("renders title, sections and paragraphs", async () => {
    renderReader();
    expect(await screen.findByRole("heading", { name: "Fixture Book" })).toBeInTheDocument();
    expect(await screen.findByText(/stores a copy on every hit/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Caching rules" })).toBeInTheDocument();
  });

  it("search filters paragraphs to matching blocks", async () => {
    renderReader();
    await screen.findByRole("heading", { name: "Fixture Book" });
    await userEvent.type(screen.getByLabelText(/Search this document/), "rerun");
    expect(screen.queryByText(/stores a copy on every hit/)).not.toBeInTheDocument();
    expect(screen.getByText(/Every widget change triggers a rerun/)).toBeInTheDocument();
  });

  it("rigor toggle hides Deep-Dive paragraphs when switched off", async () => {
    renderReader();
    await screen.findByText(/Internals of the hashing layer/);
    await userEvent.click(screen.getByRole("button", { name: /Deep-Dive/ }));
    expect(screen.queryByText(/Internals of the hashing layer/)).not.toBeInTheDocument();
    expect(screen.getByText(/Do this in your app today/)).toBeInTheDocument();
  });

  it("shows a friendly message for unknown ids", async () => {
    render(
      <MemoryRouter>
        <ReaderView docId="nope" />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/No document with id/)).toBeInTheDocument();
  });
});
