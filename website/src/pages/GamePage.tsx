import WidgetWorkshop from "../components/WidgetWorkshop";

export default function GamePage(): JSX.Element {
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-ink">3D Widget Workshop</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-sub">
        A six-question quiz about Streamlit. Each block is one possible answer.
      </p>
      <h2 className="mt-4 text-sm font-bold text-ink">How to play</h2>
      <ol className="mt-1 max-w-2xl list-decimal pl-5 text-[15px] leading-relaxed text-sub">
        <li>Read the question and the hint above the 3D scene.</li>
        <li>Click or tap a block, or use the matching button under the scene.</li>
        <li>
          Green is the right answer and red is a wrong pick. You get one try per question.
        </li>
        <li>Press “Next question”. After question 6 you see your score.</li>
      </ol>
      <p className="mt-2 text-sm text-sub">Optional: drag the scene to rotate it, scroll to zoom.</p>
      <div className="mt-6">
        <WidgetWorkshop />
      </div>
    </div>
  );
}
