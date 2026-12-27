import LiveDemoFrame from "../components/LiveDemoFrame";

export default function LiveDemoPage(): JSX.Element {
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-ink">Live Demo — Streamlit Playground</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-sub">
        The reference application, embedded: a client-side simulation of Streamlit's execution
        semantics. Change a widget and watch the whole script conceptually rerun — the run
        counter, cache hit/miss stats and session state are all visible. This is the same sandbox
        tutorial parts 01–05 and 09 ask you to verify against.
      </p>
      <div className="mt-6">
        <LiveDemoFrame />
      </div>
    </div>
  );
}
