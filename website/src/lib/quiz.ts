/**
 * Quiz scoring with per-question explanation results. MIT licensed.
 */
export interface QuizQuestion {
  id: string;
  type: "mcq" | "truefalse";
  prompt: string;
  options: string[];
  /** index into options (mcq) or 0/1 for true/false ("true" first) */
  answer: number;
  rationale: string;
  difficulty: "easy" | "medium" | "hard";
  rigor: "Applied" | "Analytical" | "Deep-Dive";
}

export interface Quiz {
  id: string;
  title: string;
  moduleId: string;
  questions: QuizQuestion[];
}

export interface QuizBank {
  quizzes: Quiz[];
}

export interface QuestionResult {
  id: string;
  chosen: number | null;
  correct: boolean;
  rationale: string;
}

export interface QuizScore {
  correct: number;
  total: number;
  results: QuestionResult[];
}

export function scoreQuiz(quiz: Quiz, answers: Record<string, number>): QuizScore {
  const results: QuestionResult[] = quiz.questions.map((q) => {
    const chosen = answers[q.id] ?? null;
    return {
      id: q.id,
      chosen,
      correct: chosen === q.answer,
      rationale: q.rationale,
    };
  });
  return {
    correct: results.filter((r) => r.correct).length,
    total: quiz.questions.length,
    results,
  };
}

export function gradeLabel(correct: number, total: number): string {
  const pct = total === 0 ? 0 : Math.round((correct / total) * 100);
  if (pct >= 85) return "Excellent — production ready";
  if (pct >= 67) return "Solid — review the misses and move on";
  if (pct >= 50) return "Getting there — revisit the chapter before the next module";
  return "Worth a slow re-read of the chapter, then retake";
}
