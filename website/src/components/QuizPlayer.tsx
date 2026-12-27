/**
 * Quiz player: loads the bank, renders one quiz at a time, scores with
 * per-question rationales, and records results into the mastery tracker.
 * MIT licensed.
 */
import { useMemo, useState } from "react";
import { baseUrl } from "../lib/content";
import { gradeLabel, scoreQuiz, type Quiz, type QuizBank, type QuizScore } from "../lib/quiz";
import { markSelfCheck, markLab, useMastery } from "../lib/storage";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { useEffect } from "react";

export default function QuizPlayer(): JSX.Element {
  const [bank, setBank] = useState<QuizBank | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [score, setScore] = useState<QuizScore | null>(null);
  const { mastery, refresh } = useMastery();

  useEffect(() => {
    fetch(`${baseUrl()}content/quiz-bank.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`quiz-bank.json returned ${r.status}`);
        return r.json() as Promise<QuizBank>;
      })
      .then((data) => {
        setBank(data);
        setActiveId(data.quizzes[0]?.id ?? null);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  const quiz: Quiz | undefined = useMemo(
    () => bank?.quizzes.find((q) => q.id === activeId),
    [bank, activeId],
  );

  if (error) {
    return (
      <Card className="border-bad">
        <p className="font-semibold text-bad">Quiz bank failed to load: {error}</p>
      </Card>
    );
  }
  if (!bank || !quiz) return <Card>Loading quizzes…</Card>;

  const submit = (): void => {
    const result = scoreQuiz(quiz, answers);
    setScore(result);
    markSelfCheck(quiz.id, result.correct);
    if (result.correct >= Math.ceil(result.total * 0.67)) markLab(`quiz-${quiz.id}`);
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose a quiz">
        {bank.quizzes.map((q) => (
          <button
            key={q.id}
            role="tab"
            aria-selected={q.id === activeId}
            onClick={() => {
              setActiveId(q.id);
              setAnswers({});
              setScore(null);
            }}
            className={
              q.id === activeId
                ? "rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-white"
                : "rounded-full border border-line bg-white px-4 py-1.5 text-sm font-semibold text-sub hover:border-accent"
            }
          >
            {q.title}
          </button>
        ))}
      </div>

      <ol className="space-y-5">
        {quiz.questions.map((q, qi) => {
          const result = score?.results.find((r) => r.id === q.id);
          return (
            <li key={q.id}>
              <Card>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="muted">Q{qi + 1}</Badge>
                  <Badge variant="warm">{q.rigor}</Badge>
                  <Badge variant="muted">{q.difficulty}</Badge>
                </div>
                <p className="mt-2 font-semibold text-ink">{q.prompt}</p>
                <div className="mt-3 space-y-2">
                  {q.options.map((opt, oi) => {
                    const chosen = answers[q.id] === oi;
                    const isAnswer = score !== null && oi === q.answer;
                    return (
                      <label
                        key={oi}
                        className={
                          "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm " +
                          (isAnswer
                            ? "border-good bg-[#f1f8f5] text-good"
                            : chosen && score !== null
                              ? "border-bad bg-[#fdf6f4] text-bad"
                              : chosen
                                ? "border-accent bg-accent-soft text-accent"
                                : "border-line hover:border-accent")
                        }
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={chosen}
                          onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                          disabled={score !== null}
                        />
                        <span className="font-mono">{opt}</span>
                      </label>
                    );
                  })}
                </div>
                {result && (
                  <p className="mt-3 rounded-lg border-l-4 border-accent bg-accent-soft p-3 text-sm text-ink">
                    <b>{result.correct ? "Correct." : `Not quite — the answer is ${q.options[q.answer]}.`}</b>{" "}
                    {result.rationale}
                  </p>
                )}
              </Card>
            </li>
          );
        })}
      </ol>

      {score === null ? (
        <Button onClick={submit} disabled={Object.keys(answers).length < quiz.questions.length}>
          Submit answers
        </Button>
      ) : (
        <Card className="bg-accent-soft">
          <p className="text-lg font-bold text-ink">
            {score.correct}/{score.total} correct — {gradeLabel(score.correct, score.total)}
          </p>
          <p className="mt-1 text-sm text-sub">
            Recorded to your mastery tracker (this browser only). Retake any time after a re-read.
          </p>
          <div className="mt-3 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setAnswers({});
                setScore(null);
              }}
            >
              Retake
            </Button>
          </div>
        </Card>
      )}
      <p className="text-xs text-sub">
        Tracker snapshot: {Object.keys(mastery.visited).length} docs visited ·{" "}
        {Object.keys(mastery.labsCompleted).length} labs marked ·{" "}
        {Object.keys(mastery.selfCheckCorrect).length} quiz scores.
      </p>
    </div>
  );
}
