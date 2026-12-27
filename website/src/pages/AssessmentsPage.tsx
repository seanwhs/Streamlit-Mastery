import MasteryPanel from "../components/MasteryPanel";
import QuizPlayer from "../components/QuizPlayer";

export default function AssessmentsPage(): JSX.Element {
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-ink">Assessments & mastery tracker</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-sub">
        Six module quizzes with scored answers and a rationale for every item, plus the mastery
        tracker that records what you have visited, which labs you marked done and how your quiz
        scores trend. Everything is stored locally and exports to JSON.
      </p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <QuizPlayer />
        <div>
          <MasteryPanel />
        </div>
      </div>
    </div>
  );
}
