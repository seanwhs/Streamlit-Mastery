import { Link } from "react-router-dom";
import Loading from "../components/Loading";
import { Badge } from "../components/ui/badge";
import { Card, CardTitle, CardBody, CardFooter } from "../components/ui/card";
import { buttonVariants } from "../components/ui/button";
import { docTutorials, useDocs } from "../lib/content";

export default function TutorialsPage(): JSX.Element {
  const { docs, loading, error } = useDocs();
  if (loading) return <Loading />;
  if (error) {
    return (
      <Card className="border-bad">
        <p className="font-semibold text-bad">Content failed to load: {error}</p>
        <p className="mt-2 text-sm text-sub">
          Run <code>npm run build:content</code> in the repository root to generate{" "}
          <code>content/docs.json</code>, then rebuild the site.
        </p>
      </Card>
    );
  }
  const tutorials = docTutorials(docs);
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-ink">Tutorial series</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-sub">
        Eleven parts, one continuous app (“Hawker Insights”). Every part follows the same rhythm:
        <b> The Target → The Concept → The Implementation → The Verification</b>. Parts 01–05 and
        09 have a matching sample in the live playground; the rest are verified in real Streamlit.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {tutorials.map((t) => (
          <Card key={t.id}>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{t.id}</Badge>
              <Badge variant="muted">{t.words.toLocaleString("en-SG")} words</Badge>
            </div>
            <CardTitle className="mt-2">{t.title.replace(/^#\s*/, "")}</CardTitle>
            <CardBody>{t.subtitle}</CardBody>
            <CardFooter>
              <Link
                to={`/read/${t.id}`}
                className={buttonVariants({ size: "sm" })}
              >
                Read part
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
      <p className="mt-6 text-sm text-sub">
        Prefer the flat files? Every part is also a markdown file under{" "}
        <code>tutorials/</code> in the repository — see{" "}
        <Link to="/training" className="text-accent underline">
          Training & downloads
        </Link>
        .
      </p>
    </div>
  );
}
