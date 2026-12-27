/**
 * Content loading for the portal reader. docs.json is generated from the
 * book/workbook/tutorial/guide markdown by scripts/build-content.mjs.
 */
import { useCallback, useEffect, useState } from "react";

export type Block =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string; rigor?: RigorLevel }
  | { type: "quote"; label: string; text: string }
  | { type: "code"; lang: string; text: string }
  | { type: "table"; header: string[]; rows: string[][] }
  | { type: "figure"; id: string; caption: string }
  | { type: "list"; items: string[] };

export type RigorLevel = "Applied" | "Analytical" | "Deep-Dive";

export interface Section {
  id: string;
  title: string;
  /** Raw markdown for this section — parsed client-side by markdown.tsx. */
  md: string;
}

export interface Doc {
  id: string;
  kind: "book" | "workbook" | "tutorial" | "guide";
  title: string;
  subtitle: string;
  words: number;
  license: string;
  banner?: string;
  sections: Section[];
}

export interface DocsFile {
  generatedAt: string;
  docs: Doc[];
}

export const DOC_LIBRARY = [
  {
    id: "main-book",
    kind: "book" as const,
    title: "Main Book",
    file: "books/main-book",
    blurb: "Fourteen full chapters from the rerun model to production deployment.",
    target: "books/main-book.pdf",
  },
  {
    id: "companion-workbook",
    kind: "workbook" as const,
    title: "Companion Workbook",
    file: "books/companion-workbook",
    blurb: "Ten labs, debugging challenges, an architecture worksheet and complete answer keys.",
    target: "books/companion-workbook.pdf",
  },
  {
    id: "trainer-guide",
    kind: "guide" as const,
    title: "Trainer Guide",
    file: "training/trainer-guide",
    blurb: "Two-day timetable, demo scripts, misconception remediation and rubrics.",
    target: "training/trainer-guide.pdf",
  },
  {
    id: "student-guide",
    kind: "guide" as const,
    title: "Student Guide",
    file: "training/student-guide",
    blurb: "Prep checklist, six-week pacing, checkpoint quizzes and a 31-term glossary.",
    target: "training/student-guide.pdf",
  },
];

export function baseUrl(): string {
  return import.meta.env.BASE_URL ?? "/";
}

export function useDocs(): { docs: Doc[]; loading: boolean; error: string | null } {
  const [state, setState] = useState<{
    docs: Doc[];
    loading: boolean;
    error: string | null;
  }>({ docs: [], loading: true, error: null });

  const load = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch(`${baseUrl()}content/docs.json`);
      if (!res.ok) throw new Error(`docs.json returned ${res.status}`);
      const data = (await res.json()) as DocsFile;
      setState({ docs: data.docs, loading: false, error: null });
    } catch (err) {
      setState({
        docs: [],
        loading: false,
        error: err instanceof Error ? err.message : "Unknown load error",
      });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return state;
}

export function findDoc(docs: Doc[], docId: string | undefined): Doc | undefined {
  return docs.find((d) => d.id === docId);
}

export function docTutorials(docs: Doc[]): Doc[] {
  return docs.filter((d) => d.kind === "tutorial");
}
