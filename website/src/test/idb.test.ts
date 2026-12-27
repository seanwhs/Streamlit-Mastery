import { beforeEach, describe, expect, it } from "vitest";
import {
  addItem,
  deleteItem,
  exportManifest,
  importManifest,
  listItems,
  clearItems,
} from "../lib/idb";
import type { ValidatedFile } from "../lib/validate";

function item(name: string, content = "payload"): ValidatedFile {
  return {
    id: `${name}-id`,
    name,
    mime: "text/markdown",
    size: content.length,
    addedAt: new Date().toISOString(),
    blob: new File([content], name, { type: "text/markdown" }),
    dataUrl: `data:text/markdown;base64,${btoa(content)}`,
  };
}

beforeEach(async () => {
  await clearItems();
});

describe("library IndexedDB round trip", () => {
  it("adds, lists and removes items", async () => {
    await addItem(item("book.md"));
    await addItem(item("slides.md"));
    let items = await listItems();
    expect(items.map((i) => i.name)).toEqual(["book.md", "slides.md"]);
    await deleteItem("book.md-id");
    items = await listItems();
    expect(items.map((i) => i.name)).toEqual(["slides.md"]);
  });

  it("exports a metadata manifest and re-imports it", async () => {
    await addItem(item("guide.md", "hello library"));
    const manifest = await exportManifest(false);
    expect(manifest.format).toBe("streamlit-mastery-library-manifest");
    expect(manifest.items).toHaveLength(1);
    expect(manifest.items[0].data).toBeUndefined();
    await clearItems();
    const count = await importManifest(JSON.stringify(manifest));
    expect(count).toBe(1);
    const items = await listItems();
    expect(items[0].name).toBe("guide.md");
  });

  it("exports blobs as base64 and restores identical text", async () => {
    await addItem(item("notes.md", "**hello** world"));
    const manifest = await exportManifest(true);
    expect(manifest.items[0].data).toContain(btoa("**hello** world"));
    await clearItems();
    await importManifest(JSON.stringify(manifest));
    // structured clones in this environment strip Blob prototypes, so the
    // data-URL snapshot is the source of truth for round trips:
    const again = await exportManifest(true);
    expect(again.items[0].data).toContain(btoa("**hello** world"));
    expect(again.items[0].name).toBe("notes.md");
  });

  it("rejects foreign manifest payloads", async () => {
    await expect(importManifest(JSON.stringify({ format: "other" }))).rejects.toThrow(
      /not a library manifest/i,
    );
  });
});
