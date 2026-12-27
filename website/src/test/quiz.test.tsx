import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import QuizPlayer from "../components/QuizPlayer";
import { gradeLabel, scoreQuiz, type Quiz } from "../lib/quiz";

const QUIZ: Quiz = {
  id: "q1",
  title: "Fixture quiz",
  moduleId: "m1",
  questions: [
    {
      id: "qa",
      type: "mcq",
      prompt: "Which cache stores copies?",
      options: ["@st.cache_data", "@st.cache_resource"],
      answer: 0,
      rationale: "cache_data returns a fresh copy per hit.",
      difficulty: "easy",
      rigor: "Applied",
    },
    {
      id: "qb",
      type: "truefalse",
      prompt: "Buttons stay true after the run they triggered.",
      options: ["true", "false"],
      answer: 1,
      rationale: "Buttons are transient: true only for the triggering run.",
      difficulty: "medium",
      rigor: "Analytical",
    },
  ],
};

const BANK = { quizzes: [QUIZ] };

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(BANK), { status: 200 })),
  );
});

describe("QuizPlayer", () => {
  it("scores answers and shows a rationale for every question", async () => {
    render(<QuizPlayer />);
    await screen.findByText("Which cache stores copies?");
    await userEvent.click(screen.getByRole("radio", { name: "@st.cache_data" }));
    const q2 = screen.getByText(/Buttons stay true after/).closest("li") as HTMLElement;
    await userEvent.click(within(q2).getByRole("radio", { name: "false" }));
    await userEvent.click(screen.getByRole("button", { name: "Submit answers" }));
    expect(screen.getByText(/2\/2 correct/)).toBeInTheDocument();
    expect(screen.getAllByText(/fresh copy per hit/).length).toBe(1);
    expect(screen.getAllByText(/true only for the triggering run/).length).toBe(1);
    // both answered states visible
    expect(screen.getAllByText(/Correct\./).length).toBeGreaterThanOrEqual(1);
  });
});

describe("scoreQuiz", () => {
  it("marks correct and wrong answers with rationales", () => {
    const result = scoreQuiz(QUIZ, { qa: 0, qb: 0 });
    expect(result.correct).toBe(1);
    expect(result.results[0].correct).toBe(true);
    expect(result.results[1].correct).toBe(false);
    expect(result.results[1].rationale).toContain("transient");
  });
  it("unanswered questions count as wrong", () => {
    const result = scoreQuiz(QUIZ, {});
    expect(result.correct).toBe(0);
    expect(result.results.every((r) => !r.correct)).toBe(true);
  });
  it("gradeLabel bands", () => {
    expect(gradeLabel(2, 2)).toContain("Excellent");
    expect(gradeLabel(3, 4)).toContain("Solid");
    expect(gradeLabel(0, 2)).toContain("re-read");
  });
});
