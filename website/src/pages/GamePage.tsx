import WidgetWorkshop from "../components/WidgetWorkshop";

export default function GamePage(): JSX.Element {
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-ink">3D Widget Workshop</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-sub">
        Drag the scene to look around; click the widget block that answers the prompt. Six rounds
        cover form submit semantics, both cache decorators, session state, transient buttons and
        streaming replies. No WebGL? The same game runs flat below the prompt.
      </p>
      <div className="mt-6">
        <WidgetWorkshop />
      </div>
    </div>
  );
}
