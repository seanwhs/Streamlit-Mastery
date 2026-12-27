import type { RigorState } from "../../lib/rigor";
import { RIGOR_LEVELS } from "../../lib/rigor";
import type { RigorLevel } from "../../lib/content";
import { clsx } from "clsx";

const LABELS: Record<RigorLevel, string> = {
  Applied: "Applied / Simulation",
  Analytical: "Analytical / Standard",
  "Deep-Dive": "Deep-Dive / Formal",
};

export default function RigorToggles({
  state,
  onChange,
}: {
  state: RigorState;
  onChange: (next: RigorState) => void;
}): JSX.Element {
  return (
    <div
      role="group"
      aria-label="Rigor depth toggles"
      className="flex flex-wrap items-center gap-2"
    >
      <span className="text-xs font-semibold uppercase tracking-wide text-sub">
        Rigor
      </span>
      {RIGOR_LEVELS.map((level: RigorLevel) => (
        <button
          key={level}
          type="button"
          aria-pressed={state[level]}
          title={LABELS[level]}
          onClick={() => onChange({ ...state, [level]: !state[level] })}
          className={clsx(
            "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
            state[level]
              ? "border-accent bg-accent-soft text-accent"
              : "border-line bg-white text-sub/60 line-through",
          )}
        >
          {LABELS[level]}
        </button>
      ))}
    </div>
  );
}
