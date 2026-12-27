import { Link } from "react-router-dom";
import Scene3D from "../components/Scene3D";
import { Badge } from "../components/ui/badge";
import { Card, CardTitle, CardBody, CardFooter } from "../components/ui/card";
import { buttonVariants, LinkButton } from "../components/ui/button";
import { DOC_LIBRARY, baseUrl } from "../lib/content";
import { markVisited, useMastery } from "../lib/storage";
import { useEffect } from "react";

const TOURS = [
  {
    to: "/read/main-book",
    title: "Read the Main Book",
    blurb: "Fourteen chapters with the Four-Question Framework, pitfall traps and rigor toggles.",
    badge: "Book",
  },
  {
    to: "/tutorials",
    title: "Follow the Tutorials",
    blurb: "Eleven parts building one real app — Target, Concept, Implementation, Verification.",
    badge: "Series",
  },
  {
    to: "/live-demo",
    title: "Play in the Live Demo",
    blurb: "A sandboxed Streamlit runtime you can rerun, reset and inspect — no Python needed.",
    badge: "Playground",
  },
  {
    to: "/game",
    title: "Enter the Widget Workshop",
    blurb: "Route widgets to the right home in a 3D workshop (with a flat fallback).",
    badge: "3D Game",
  },
];

export default function Home(): JSX.Element {
  const { mastery } = useMastery();
  useEffect(() => {
    markVisited("home");
  }, []);

  return (
    <div className="space-y-10">
      <section className="grid items-center gap-6 lg:grid-cols-2">
        <div>
          <Badge variant="warm">Draft Edition · FOSS · MIT + CC BY-SA 4.0</Badge>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight text-ink sm:text-5xl">
            Streamlit Mastery
          </h1>
          <p className="mt-2 text-xl font-semibold text-accent">
            From First Script to Production Data App
          </p>
          <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-sub">
            A complete open educational ecosystem for Streamlit: a full-length book, a lab-heavy
            companion workbook, an eleven-part tutorial series, trainer and student guides, a
            client-side playground that makes the rerun model visible, and a 3D widget workshop.
            Everything runs in the browser and everything is free to reuse.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <LinkButton to="/read/main-book">Start reading</LinkButton>
            <LinkButton to="/live-demo" variant="outline">
              Open the live demo
            </LinkButton>
                <LinkButton to="/training" variant="ghost">
              Downloads ↓
            </LinkButton>
          </div>
          <p className="mt-4 text-xs text-sub">
            Your tracker: {Object.keys(mastery.visited).length} pages visited ·{" "}
            {Object.keys(mastery.labsCompleted).length} labs marked — stored locally, exportable
            from Assessments.
          </p>
        </div>
        <Scene3D className="h-[340px] overflow-hidden rounded-card border border-line" />
      </section>

      <section>
        <h2 className="text-2xl font-bold text-ink">Four ways in</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {TOURS.map((t) => (
            <Link key={t.to} to={t.to} className="group">
              <Card className="h-full">
                <Badge>{t.badge}</Badge>
                <CardTitle className="mt-2 group-hover:text-accent">{t.title}</CardTitle>
                <CardBody>{t.blurb}</CardBody>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-ink">The library on this site</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DOC_LIBRARY.map((d) => (
            <Card key={d.id}>
              <Badge variant="muted">{d.kind}</Badge>
              <CardTitle className="mt-2">{d.title}</CardTitle>
              <CardBody>{d.blurb}</CardBody>
              <CardFooter>
                <LinkButton size="sm" variant="outline" to={`/read/${d.id}`}>
                  Read online
                </LinkButton>
                <a
                  className={buttonVariants({ variant: "ghost", size: "sm" })}
                  href={`${baseUrl()}downloads/${d.target}`}
                >
                  PDF ↓
                </a>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      <section className="rounded-card border border-line bg-surface p-6">
        <h2 className="text-xl font-bold text-ink">About the author</h2>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-sub">
          Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified
          Technical Trainer based in Singapore. He works at the intersection of agentic AI
          engineering and cybersecurity operations, designing secure, AI-augmented systems for
          high-stakes environments. Through training in Singapore and regulated industries, he
          helps engineers and technical leaders move from experimental AI pilots to resilient
          production systems.
        </p>
      </section>
    </div>
  );
}
