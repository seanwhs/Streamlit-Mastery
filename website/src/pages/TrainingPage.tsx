import { useEffect } from "react";
import { Badge } from "../components/ui/badge";
import { Card, CardTitle, CardBody, CardFooter } from "../components/ui/card";
import { buttonVariants } from "../components/ui/button";
import { baseUrl } from "../lib/content";
import { markVisited } from "../lib/storage";

const DOWNLOADS = [
  {
    target: "books/main-book.pdf",
    title: "Main Book (PDF)",
    blurb: "Fourteen unabridged chapters, diagrams, cartoons, key-concept boxes.",
    kind: "Book",
  },
  {
    target: "books/main-book.docx",
    title: "Main Book (DOCX)",
    blurb: "Word version for annotation and remixing (CC BY-SA 4.0).",
    kind: "Book",
  },
  {
    target: "books/companion-workbook.pdf",
    title: "Companion Workbook (PDF)",
    blurb: "Ten labs, debugging challenges, architecture worksheet, answer keys.",
    kind: "Workbook",
  },
  {
    target: "books/companion-workbook.docx",
    title: "Companion Workbook (DOCX)",
    blurb: "Word version of every lab and worked solution.",
    kind: "Workbook",
  },
  {
    target: "training/slide-deck.pptx",
    title: "Slide Deck (PPTX)",
    blurb: "34 slides with speaker notes and lab cues for a two-day workshop.",
    kind: "Training",
  },
  {
    target: "training/slide-deck.pdf",
    title: "Slide Deck (PDF)",
    blurb: "Printable deck export.",
    kind: "Training",
  },
  {
    target: "training/trainer-guide.pdf",
    title: "Trainer Guide (PDF)",
    blurb: "Timetable, demo scripts, misconception table, troubleshooting matrix.",
    kind: "Training",
  },
  {
    target: "training/trainer-guide.docx",
    title: "Trainer Guide (DOCX)",
    blurb: "Word version for facilitators.",
    kind: "Training",
  },
  {
    target: "training/student-guide.pdf",
    title: "Student Guide (PDF)",
    blurb: "Prep checklist, six-week pacing, quizzes, glossary, action plan.",
    kind: "Training",
  },
  {
    target: "training/student-guide.docx",
    title: "Student Guide (DOCX)",
    blurb: "Word version for learners.",
    kind: "Training",
  },
];

export default function TrainingPage(): JSX.Element {
  useEffect(() => {
    markVisited("training");
  }, []);
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-ink">Training & downloads</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-sub">
        Everything ships in the repository too. Books and course materials are CC BY-SA 4.0 —
        remix them with attribution and share alike. All sample data is illustrative.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DOWNLOADS.map((d) => (
          <Card key={d.target}>
            <Badge variant="muted">{d.kind}</Badge>
            <CardTitle className="mt-2">{d.title}</CardTitle>
            <CardBody>{d.blurb}</CardBody>
            <CardFooter>
              <a
                className={buttonVariants({ variant: "outline", size: "sm" })}
                href={`${baseUrl()}downloads/${d.target}`}
              >
                Download
              </a>
            </CardFooter>
          </Card>
        ))}
      </div>
      <Card className="mt-8">
        <CardTitle>Reading paths</CardTitle>
        <CardBody>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <b>Self-paced:</b> tutorials part 00 → 10, with the matching book chapter after each
              part and the workbook lab as homework.
            </li>
            <li>
              <b>Two-day workshop:</b> trainer guide timetable, slide deck, labs W1–W10.
            </li>
            <li>
              <b>Reference:</b> main book chapters stand alone — start at the rerun model (Ch 2)
              if you already build apps.
            </li>
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}
