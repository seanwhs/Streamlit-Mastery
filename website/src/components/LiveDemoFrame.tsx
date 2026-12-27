/**
 * Embedded live application: the built app bundle served from
 * public/app/ inside a sandboxed iframe, with Reset / Sandbox State,
 * View Source / Open Tutorial Step, Full-screen toggle, and a
 * "Running in client-side sandbox mode" banner. MIT licensed.
 */
import { clsx } from "clsx";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { baseUrl } from "../lib/content";
import { Button, buttonVariants } from "./ui/button";

const SAMPLES: { id: string; label: string; tutorial: string }[] = [
  { id: "hello", label: "Hello (part 01)", tutorial: "part-01-your-first-app" },
  { id: "session-state", label: "Session state (part 02)", tutorial: "part-02-widgets-and-state" },
  { id: "caching", label: "Caching (part 03)", tutorial: "part-03-caching" },
  { id: "layout", label: "Layout (part 04)", tutorial: "part-04-layout" },
  { id: "charts", label: "Charts (part 05)", tutorial: "part-05-data-and-charts" },
  { id: "chat", label: "Chat (part 09)", tutorial: "part-09-chatbots" },
];

export default function LiveDemoFrame(): JSX.Element {
  const [offline, setOffline] = useState(!navigator.onLine);
  const [frameKey, setFrameKey] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const sample = SAMPLES[0];

  useEffect(() => {
    const on = (): void => setOffline(false);
    const off = (): void => setOffline(true);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const toggleFullscreen = (): void => {
    const node = containerRef.current;
    if (!node) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      setFullscreen(false);
    } else {
      void node.requestFullscreen().then(() => setFullscreen(true));
    }
  };

  return (
    <div className="space-y-4">
      {offline && (
        <p className="rounded-card border border-warm bg-[#fff7e6] px-4 py-2 text-sm font-semibold text-[#8a6a1c]">
          Running in client-side sandbox mode — no server needed. Reruns, session state and caches
          are simulated in your browser.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2 no-print" role="toolbar" aria-label="Sandbox controls">
        <Button size="sm" onClick={() => setFrameKey((k) => k + 1)}>
          Reset / Sandbox State
        </Button>
        <Link
          to={`/read/${sample.tutorial}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          View Source / Open Tutorial Step
        </Link>
        <Button size="sm" variant="outline" onClick={toggleFullscreen}>
          {fullscreen ? "Exit full screen" : "Full-screen"}
        </Button>
        <span className="text-xs text-sub">
          The playground simulates Streamlit's rerun model in TypeScript — watch the run counter
          and cache stats.
        </span>
      </div>
      <div
        ref={containerRef}
        className={clsx(
          "overflow-hidden rounded-card border border-line bg-white",
          fullscreen ? "h-full p-2" : "h-[560px]",
        )}
      >
        <iframe
          key={frameKey}
          title="Streamlit Playground — embedded live application"
          src={`${baseUrl()}app/index.html`}
          className="h-full w-full"
          sandbox="allow-scripts allow-same-origin allow-downloads"
          loading="lazy"
        />
      </div>
      <p className="text-xs text-sub no-print">
        Embedded bundle: <code>website/public/app/</code> — built with a relative asset base so it
        works on GitHub Pages project sites and fully offline. Reset re-mounts the iframe, which
        returns session state, caches and the run counter to their first run.
      </p>
    </div>
  );
}
