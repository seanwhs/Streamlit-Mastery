/**
 * Mastery tracker dashboard: counts, export/import (JSON), reset.
 * MIT licensed.
 */
import { useRef, useState } from "react";
import {
  downloadJson,
  exportMastery,
  importMastery,
  resetMastery,
  useMastery,
} from "../lib/storage";
import { Button } from "./ui/button";
import { Card, CardTitle } from "./ui/card";
import { Textarea } from "./ui/input";

function Stat({ label, value }: { label: string; value: number }): JSX.Element {
  return (
    <div className="rounded-card border border-line bg-surface p-4 text-center">
      <p className="text-2xl font-extrabold text-accent">{value}</p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-sub">{label}</p>
    </div>
  );
}

export default function MasteryPanel(): JSX.Element {
  const { mastery, refresh } = useMastery();
  const [notice, setNotice] = useState<string | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [payload, setPayload] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const visited = Object.keys(mastery.visited).length;
  const labs = Object.keys(mastery.labsCompleted).length;
  const checks = Object.values(mastery.selfCheckCorrect).reduce((a, b) => a + b, 0);

  return (
    <Card>
      <CardTitle>Mastery tracker</CardTitle>
      <p className="mt-1 text-sm text-sub">
        Stored locally in your browser (localStorage). Export a JSON snapshot to carry progress
        to another machine, import it to restore, or reset to a clean slate.
      </p>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Stat label="Docs visited" value={visited} />
        <Stat label="Labs marked" value={labs} />
        <Stat label="Quiz points" value={checks} />
      </div>
      {mastery.updatedAt && (
        <p className="mt-3 text-xs text-sub">Last updated: {mastery.updatedAt}</p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => downloadJson("streamlit-mastery-progress.json", exportMastery())}
        >
          Export JSON
        </Button>
        <Button size="sm" variant="outline" onClick={() => setShowImport((v) => !v)}>
          Import JSON
        </Button>
        <Button
          size="sm"
          variant="danger"
          onClick={() => {
            resetMastery();
            refresh();
            setNotice("Tracker reset — a fresh Draft Edition of your progress.");
          }}
        >
          Reset
        </Button>
      </div>
      {showImport && (
        <div className="mt-3 space-y-2">
          <Textarea
            rows={5}
            placeholder="Paste a streamlit-mastery-progress.json export here…"
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => {
                try {
                  importMastery(payload);
                  refresh();
                  setNotice("Import succeeded — progress restored.");
                  setShowImport(false);
                  setPayload("");
                } catch {
                  setNotice("Import failed: that does not look like a mastery export.");
                }
              }}
            >
              Import pasted JSON
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  importMastery(await file.text());
                  refresh();
                  setNotice("Import succeeded from file.");
                  setShowImport(false);
                } catch {
                  setNotice("Import failed: that file is not a mastery export.");
                }
              }}
            />
            <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()}>
              Choose file…
            </Button>
          </div>
        </div>
      )}
      {notice && <p className="mt-3 text-sm font-semibold text-good">{notice}</p>}
    </Card>
  );
}
