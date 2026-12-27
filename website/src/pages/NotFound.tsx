import { useEffect } from "react";
import { LinkButton } from "../components/ui/button";

export default function NotFound(): JSX.Element {
  useEffect(() => {
    document.title = "Page not found — Streamlit Mastery";
  }, []);
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="text-6xl font-extrabold text-accent">404</p>
      <h1 className="mt-2 text-2xl font-bold text-ink">That route rerouted</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-sub">
        Like a Streamlit script after a widget change, this page ran top to bottom and found no
        matching element. The <code>404.html</code> fallback brought you here so the router could
        take over.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <LinkButton to="/">Back to the home page</LinkButton>
        <LinkButton to="/read/main-book" variant="outline">
          Open the Main Book
        </LinkButton>
      </div>
    </div>
  );
}
