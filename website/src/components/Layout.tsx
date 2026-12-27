import { clsx } from "clsx";
import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Home", end: true },
  { to: "/read/main-book", label: "Read", end: false },
  { to: "/tutorials", label: "Tutorials", end: false },
  { to: "/training", label: "Training", end: false },
  { to: "/live-demo", label: "Live Demo", end: false },
  { to: "/game", label: "3D Game", end: false },
  { to: "/assessments", label: "Assessments", end: false },
  { to: "/library", label: "Library", end: false },
];

export default function Layout({ children }: { children: ReactNode }): JSX.Element {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = (): void => setOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-accent focus:px-3 focus:py-1.5 focus:text-white"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur no-print">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-bold text-accent">
            <span aria-hidden="true" className="text-xl">
              ⚡
            </span>
            <span>Streamlit Mastery</span>
            <span className="hidden rounded-full bg-[#fff7e6] px-2 py-0.5 text-[10px] font-semibold text-warm sm:inline">
              Draft Edition
            </span>
          </Link>
          <button
            type="button"
            className="ml-auto rounded-lg border border-line px-3 py-1.5 text-sm md:hidden"
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((v) => !v)}
          >
            Menu
          </button>
          <nav
            id="site-nav"
            aria-label="Primary"
            className={clsx(
              "md:flex md:items-center md:gap-1",
              open ? "absolute inset-x-0 top-full flex flex-col gap-1 border-b border-line bg-white p-4 shadow-lg" : "hidden",
            )}
          >
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  clsx(
                    "rounded-lg px-3 py-1.5 text-sm font-medium",
                    isActive ? "bg-accent-soft text-accent" : "text-sub hover:text-accent",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        {children}
      </main>
      <footer className="border-t border-line bg-surface no-print">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm text-sub md:grid-cols-3">
          <div>
            <p className="font-bold text-ink">Streamlit Mastery</p>
            <p className="mt-1 leading-relaxed">
              From First Script to Production Data App — a FOSS educational ecosystem. Draft Edition.
            </p>
          </div>
          <div>
            <p className="font-bold text-ink">About the author</p>
            <p className="mt-1 leading-relaxed">
              Sean Wong — Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified
              Technical Trainer based in Singapore. He works at the intersection of agentic AI
              engineering and cybersecurity operations, designing secure, AI-augmented systems for
              high-stakes environments, and helps engineers and technical leaders move from
              experimental AI pilots to resilient production systems.
            </p>
          </div>
          <div>
            <p className="font-bold text-ink">Licenses</p>
            <p className="mt-1 leading-relaxed">
              Code: MIT. Books, diagrams and course materials: CC BY-SA 4.0. Third-party notices in
              THIRD_PARTY_NOTICES.md. All sample data is illustrative.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
