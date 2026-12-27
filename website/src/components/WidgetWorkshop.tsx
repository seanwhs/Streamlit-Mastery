/**
 * Widget Workshop — the 3D simulation game. A prompt names a Streamlit
 * widget; four labeled 3D blocks float in the scene; clicking the right
 * one scores a point. The identical game runs as 2D buttons when WebGL
 * is unavailable or the canvas fails, so the route never dead-ends.
 * MIT licensed.
 */
import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { clsx } from "clsx";
import { CanvasTexture, SRGBColorSpace } from "three";
import { Component, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

interface WidgetOption {
  label: string;
  color: string;
}

const ROUNDS: { prompt: string; hint: string; answer: string; options: WidgetOption[] }[] = [
  {
    prompt: "Which widget inside st.form sends your changes and triggers the rerun?",
    hint: "Chapter 10 — st.form batches widget changes until the submit button is pressed.",
    answer: "st.form_submit_button",
    options: [
      { label: "st.slider", color: "#2c6e8a" },
      { label: "st.form_submit_button", color: "#4a8b6f" },
      { label: "st.checkbox", color: "#5b8db8" },
      { label: "st.text_input", color: "#b0533e" },
    ],
  },
  {
    prompt: "Which decorator stores a fresh COPY of a DataFrame on every hit?",
    hint: "Chapter 5 — cache_data copies, cache_resource shares the object itself.",
    answer: "@st.cache_data",
    options: [
      { label: "@st.cache_resource", color: "#b0533e" },
      { label: "st.metric", color: "#5b8db8" },
      { label: "@st.cache_data", color: "#4a8b6f" },
      { label: "st.rerun", color: "#2c6e8a" },
    ],
  },
  {
    prompt: "Which container survives every rerun within one browser session?",
    hint: "Chapter 4 — local variables reset; this one rides across reruns.",
    answer: "st.session_state",
    options: [
      { label: "st.session_state", color: "#4a8b6f" },
      { label: "st.columns", color: "#5b8db8" },
      { label: "st.sidebar", color: "#2c6e8a" },
      { label: "st.expander", color: "#d4a030" },
    ],
  },
  {
    prompt: "Which widget is transient: true only on the run it triggers?",
    hint: "Chapter 4 — click, rerun, then it resets to false.",
    answer: "st.button",
    options: [
      { label: "st.selectbox", color: "#5b8db8" },
      { label: "st.download_button", color: "#d4a030" },
      { label: "st.button", color: "#2c6e8a" },
      { label: "st.radio", color: "#b0533e" },
    ],
  },
  {
    prompt: "Which element streams tokens of a model reply into the chat area?",
    hint: "Chapter 12 — it accepts a generator and writes chunks as they arrive.",
    answer: "st.write_stream",
    options: [
      { label: "st.write_stream", color: "#4a8b6f" },
      { label: "st.chat_input", color: "#2c6e8a" },
      { label: "st.toast", color: "#d4a030" },
      { label: "st.code", color: "#b0533e" },
    ],
  },
  {
    prompt: "Which decorator should hold a machine-learning model object?",
    hint: "Chapter 11 — one shared instance, not copies.",
    answer: "@st.cache_resource",
    options: [
      { label: "@st.cache_data", color: "#5b8db8" },
      { label: "@st.cache_resource", color: "#d4a030" },
      { label: "st.fragment", color: "#2c6e8a" },
      { label: "st.status", color: "#4a8b6f" },
    ],
  },
];

function shuffleRound(roundIndex: number): WidgetOption[] {
  // deterministic shuffle so Playwright E2E stays stable
  const opts = [...ROUNDS[roundIndex % ROUNDS.length].options];
  let seed = roundIndex + 7;
  for (let i = opts.length - 1; i > 0; i -= 1) {
    seed = (seed * 31 + 17) % 1013;
    const j = seed % (i + 1);
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return opts;
}

/** Label drawn to a texture, so it renders with the scene (no DOM overlay). */
function Label({ text }: { text: string }): JSX.Element {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 96;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 512, 96);
      ctx.fillStyle = "#1c2a3a";
      ctx.font = "bold 44px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 256, 50, 492);
    }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, [text]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite position={[0, 0, 1]} scale={[2.2, 0.41, 1]} renderOrder={1}>
      <spriteMaterial map={texture} depthTest={false} toneMapped={false} />
    </sprite>
  );
}

function Cube({
  position,
  color,
  label,
  onClick,
  status,
}: {
  position: [number, number, number];
  color: string;
  label: string;
  onClick: () => void;
  status: "idle" | "right" | "wrong";
}): JSX.Element {
  return (
    <mesh
      position={position}
      castShadow
      onClick={(e) => {
        e.stopPropagation(); // only the front block counts
        if (e.delta <= 5) onClick(); // a drag is not an answer
      }}
    >
      <boxGeometry args={[1.6, 1.6, 1.6]} />
      <meshStandardMaterial
        color={status === "right" ? "#4a8b6f" : status === "wrong" ? "#b0533e" : color}
        roughness={0.4}
      />
      <Label text={label} />
    </mesh>
  );
}

const WIDE: [number, number, number][] = [
  [-3.4, 0.6, 0],
  [-1.15, 1.3, -0.8],
  [1.15, 0.9, 0.4],
  [3.4, 1.6, -0.4],
];
const NARROW: [number, number, number][] = [
  [-1.2, 2, 0],
  [1.2, 2, 0],
  [-1.2, -0.1, 0],
  [1.2, -0.1, 0],
];

function Cubes({
  options,
  onPick,
  statusOf,
}: {
  options: WidgetOption[];
  onPick: (label: string) => void;
  statusOf: (label: string) => "idle" | "right" | "wrong";
}): JSX.Element {
  const narrow = useThree((state) => state.size.width / state.size.height < 1.5);
  const positions = narrow ? NARROW : WIDE;
  return (
    <>
      {options.map((opt, i) => (
        <Cube
          key={opt.label}
          position={positions[i % 4]}
          color={opt.color}
          label={opt.label}
          onClick={() => onPick(opt.label)}
          status={statusOf(opt.label)}
        />
      ))}
    </>
  );
}

function Scene3D({
  options,
  onPick,
  statusOf,
}: {
  options: WidgetOption[];
  onPick: (label: string) => void;
  statusOf: (label: string) => "idle" | "right" | "wrong";
}): JSX.Element {
  return (
    <Canvas camera={{ position: [0, 2.4, 9.5], fov: 42 }} dpr={[1, 1.75]}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 7, 4]} intensity={1.2} />
      <mesh position={[0, -1.6, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[6.5, 48]} />
        <meshStandardMaterial color="#eaf3f8" roughness={0.95} />
      </mesh>
      <Cubes options={options} onPick={onPick} statusOf={statusOf} />
      <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 1.9} />
    </Canvas>
  );
}

export default function WidgetWorkshop(): JSX.Element {
  const [roundIndex, setRoundIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [asked, setAsked] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [crashed, setCrashed] = useState(false);

  const round = ROUNDS[roundIndex % ROUNDS.length];
  const options = useMemo(() => shuffleRound(roundIndex), [roundIndex]);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") ?? c.getContext("webgl");
      setWebgl(gl !== null);
    } catch {
      setWebgl(false);
    }
  }, []);

  const onPick = useCallback(
    (label: string): void => {
      if (picked !== null) return;
      setPicked(label);
      setAsked((a) => a + 1);
      if (label === round.answer) setScore((s) => s + 1);
    },
    [picked, round.answer],
  );

  const finished = picked !== null && roundIndex === ROUNDS.length - 1;

  const restart = (): void => {
    setScore(0);
    setAsked(0);
    setPicked(null);
    setRoundIndex(0);
  };

  const next = (): void => {
    if (finished) return restart();
    setPicked(null);
    setRoundIndex((i) => i + 1);
  };

  const statusOf = useCallback(
    (label: string): "idle" | "right" | "wrong" => {
      if (picked === null) return "idle";
      if (label === round.answer) return "right";
      if (label === picked) return "wrong";
      return "idle";
    },
    [picked, round.answer],
  );

  const resolved3d = webgl === true && !crashed;

  return (
    <div>
      <div className="rounded-card border border-line bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-ink">{round.prompt}</p>
          <p className="text-sm text-sub">
            Score <b className="text-ink">{score}</b>/{asked} · Round {roundIndex + 1} of {ROUNDS.length}
          </p>
        </div>
        <p className="mt-1 text-xs italic text-sub">{round.hint}</p>
      </div>

      <div className="mt-4 h-[380px] overflow-hidden rounded-card border border-line">
        {resolved3d ? (
          <Scene3DBoundary onCrash={() => setCrashed(true)}>
            <Scene3D options={options} onPick={onPick} statusOf={statusOf} />
          </Scene3DBoundary>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 bg-surface p-6 text-center">
            <p className="text-sm font-semibold text-sub">
              {webgl === false
                ? "3D is not available on this device (flat mode). Use the answer buttons below."
                : "The 3D view hit an error (flat mode). Use the answer buttons below."}
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {options.map((opt) => (
          <button
            key={opt.label}
            type="button"
            disabled={picked !== null}
            onClick={() => onPick(opt.label)}
            className={clsx(
              "rounded-card border break-all px-3 py-3 font-mono text-sm font-bold",
              statusOf(opt.label) === "right" && "border-good bg-[#f1f8f5] text-good",
              statusOf(opt.label) === "wrong" && "border-bad bg-[#fdf6f4] text-bad",
              statusOf(opt.label) === "idle" && "border-line bg-white text-ink hover:border-accent",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent/90"
          onClick={next}
          disabled={picked === null}
        >
          {finished ? "Play again" : "Next question"}
        </button>
        <button
          type="button"
          className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-accent"
          onClick={restart}
        >
          Reset score
        </button>
        {picked !== null && (
          <p
            className={clsx(
              "text-sm font-semibold",
              picked === round.answer ? "text-good" : "text-bad",
            )}
          >
            {picked === round.answer
              ? "Correct — the rerun model smiles on you."
              : `Not quite. The answer is ${round.answer}.`}
          </p>
        )}
      </div>
      {finished && (
        <p role="status" className="mt-3 text-base font-bold text-ink">
          Game over: you scored {score} out of {ROUNDS.length}.
        </p>
      )}
    </div>
  );
}

class Scene3DBoundary extends Component<
  { children: ReactNode; onCrash: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  componentDidCatch(): void {
    this.props.onCrash();
  }
  render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}
