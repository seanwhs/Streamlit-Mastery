/**
 * Content uploader + library: drag-and-drop / file-picker upload with
 * MIME + size validation, IndexedDB persistence, JSON manifest
 * export/import and safe removal. MIT licensed.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  addItem,
  clearItems,
  deleteItem,
  exportManifest,
  fileToDataUrl,
  importManifest,
  listItems,
} from "../lib/idb";
import { ACCEPTED_TYPES, MAX_SIZE_BYTES, validateFile } from "../lib/validate";
import type { ValidationFailure, ValidatedFile } from "../lib/validate";
import { downloadJson } from "../lib/storage";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardTitle } from "./ui/card";

function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function Uploader(): JSX.Element {
  const [items, setItems] = useState<ValidatedFile[]>([]);
  const [failures, setFailures] = useState<ValidationFailure[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async (): Promise<void> => {
    try {
      setItems(await listItems());
    } catch {
      setNotice("IndexedDB is unavailable in this browser context — the library cannot persist here.");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const acceptFiles = useCallback(
    async (files: FileList | File[]): Promise<void> => {
      const failures: ValidationFailure[] = [];
      let accepted = 0;
      for (const file of Array.from(files)) {
        const result = validateFile(file);
        if ("reason" in result) {
          failures.push(result);
        } else {
          await addItem({ ...result, dataUrl: await fileToDataUrl(file) });
          accepted += 1;
        }
      }
      setFailures(failures);
      setNotice(accepted > 0 ? `${accepted} item(s) added to your local library.` : null);
      await refresh();
    },
    [refresh],
  );

  return (
    <div className="space-y-6">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload files: drag and drop or press Enter to browse"
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void acceptFiles(e.dataTransfer.files);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onClick={() => inputRef.current?.click()}
        className={
          "cursor-pointer rounded-card border-2 border-dashed p-10 text-center transition-colors " +
          (dragging ? "border-accent bg-accent-soft" : "border-line bg-white hover:border-accent")
        }
      >
        <p className="text-lg font-semibold text-ink">
          Drop books, docs, comics, slides, video or stories here
        </p>
        <p className="mt-1 text-sm text-sub">
          or click to browse. PDF · Markdown · JSON · PNG/JPEG/WebP · MP4 · MP3 — up to{" "}
          {humanSize(MAX_SIZE_BYTES)} per file. Everything stays in your browser (IndexedDB).
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void acceptFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {failures.length > 0 && (
        <Card className="border-bad bg-[#fdf6f4]">
          <CardTitle className="text-bad">Rejected files</CardTitle>
          <ul className="mt-2 space-y-1 text-sm text-bad">
            {failures.map((f) => (
              <li key={f.name}>
                <b>{f.name}</b> — {f.reason}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {notice && <p className="text-sm font-semibold text-good">{notice}</p>}

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Library ({items.length} item{items.length === 1 ? "" : "s"})</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={items.length === 0}
              onClick={async () => {
                downloadJson(
                  "library-manifest.json",
                  JSON.stringify(await exportManifest(false), null, 2),
                );
                setNotice("Manifest exported (metadata only).");
              }}
            >
              Export manifest
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={items.length === 0}
              onClick={async () => {
                downloadJson(
                  "library-full.json",
                  JSON.stringify(await exportManifest(true), null, 2),
                );
                setNotice("Full export downloaded (includes file payloads).");
              }}
            >
              Export with contents
            </Button>
            <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink hover:border-accent">
              Import manifest
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const n = await importManifest(await file.text());
                    setNotice(`Imported ${n} item(s) from manifest.`);
                    await refresh();
                  } catch {
                    setNotice("Import failed: not a library manifest export.");
                  }
                  e.target.value = "";
                }}
              />
            </label>
            <Button
              size="sm"
              variant="danger"
              disabled={items.length === 0}
              onClick={async () => {
                await clearItems();
                await refresh();
                setNotice("Library cleared.");
              }}
            >
              Clear library
            </Button>
          </div>
        </div>
        {items.length === 0 ? (
          <p className="mt-3 text-sm text-sub">
            Nothing stored yet. Uploads persist in IndexedDB — they survive reloads and stay on
            this device only.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 rounded-card border border-line p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                  <p className="mt-0.5 flex flex-wrap gap-1.5">
                    <Badge variant="muted">{ACCEPTED_TYPES[item.mime] ?? item.mime}</Badge>
                    <Badge variant="muted">{humanSize(item.size)}</Badge>
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={async () => {
                    await deleteItem(item.id);
                    await refresh();
                    setNotice(`Removed “${item.name}”.`);
                  }}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

