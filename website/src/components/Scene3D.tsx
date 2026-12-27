/**
 * Home hero: a small R3F scene of floating "widget" blocks. Lazy-loaded
 * with the route; on WebGL failure it degrades to a static banner —
 * never an infinite spinner, never a crash. MIT licensed.
 */
import { Canvas } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function useWebGLAvailable(): boolean {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      setOk(gl !== null);
    } catch {
      setOk(false);
    }
  }, []);
  return ok === true;
}

function Block({
  position,
  color,
}: {
  position: [number, number, number];
  color: string;
}): JSX.Element {
  return (
    <Float speed={1.6} rotationIntensity={0.5} floatIntensity={0.9}>
      <mesh position={position} castShadow>
        <boxGeometry args={[1.1, 1.1, 1.1]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.15} />
      </mesh>
    </Float>
  );
}

function Scene(): JSX.Element {
  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 3]} intensity={1.15} />
      <Block position={[-1.8, 0.4, 0]} color="#2c6e8a" />
      <Block position={[0, 1.1, -0.6]} color="#d4a030" />
      <Block position={[1.8, 0.2, 0.2]} color="#4a8b6f" />
      <mesh position={[0, -1.4, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.2, 48]} />
        <meshStandardMaterial color="#eaf3f8" roughness={0.9} />
      </mesh>
      <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 1.8} autoRotate autoRotateSpeed={0.6} />
    </>
  );
}

export default function Scene3D({ className }: { className?: string }): JSX.Element {
  const webgl = useWebGLAvailable();
  const [lost, setLost] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const glRef = useRef<WebGLRenderingContext | null>(null);

  if (!webgl) {
    return (
      <div className={className} role="img" aria-label="Decorative 3D widget blocks (static fallback)">
        <div className="flex h-full min-h-[220px] items-center justify-center rounded-card bg-gradient-to-br from-accent-soft to-white">
          <div className="text-center text-sm text-sub">
            <p className="text-3xl">🧊 🧊 🧊</p>
            <p className="mt-2">3D is off for this device — the words still work.</p>
          </div>
        </div>
      </div>
    );
  }

  if (lost) {
    return (
      <div className={className}>
        <div className="flex h-full min-h-[220px] flex-col items-center justify-center rounded-card border border-line bg-surface text-center text-sm text-sub">
          <p className="font-semibold text-ink">The 3D canvas lost its context.</p>
          <p className="mt-1">This happens when the GPU is busy or the tab was backgrounded.</p>
          <button
            type="button"
            className="mt-3 rounded-lg border border-accent px-4 py-1.5 font-semibold text-accent hover:bg-accent hover:text-white"
            onClick={() => {
              setLost(false);
              setAttempt((a) => a + 1);
            }}
          >
            Restore 3D view
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={className} data-attempt={attempt}>
      <SceneBoundary
        fallback={
          <div className="flex h-full min-h-[220px] items-center justify-center rounded-card bg-surface text-sm text-sub">
            3D scene unavailable — continuing without it.
          </div>
        }
      >
        <Canvas
          camera={{ position: [4.2, 2.6, 5.2], fov: 45 }}
          dpr={[1, 1.75]}
          onCreated={({ gl }) => {
            glRef.current = gl.getContext() as WebGLRenderingContext | null;
            const canvas = gl.domElement;
            const onLost = (ev: Event): void => {
              ev.preventDefault();
              setLost(true);
            };
            canvas.addEventListener("webglcontextlost", onLost, false);
          }}
        >
          <Scene />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
