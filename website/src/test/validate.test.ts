import { describe, expect, it } from "vitest";
import { validateFile, MAX_SIZE_BYTES } from "../lib/validate";

describe("uploader validation", () => {
  it("accepts a supported file with content", () => {
    const file = new File(["# hello"], "notes.md", { type: "text/markdown" });
    const result = validateFile(file);
    expect("reason" in result).toBe(false);
    if (!("reason" in result)) {
      expect(result.name).toBe("notes.md");
      expect(result.mime).toBe("text/markdown");
      expect(result.blob).toBe(file);
    }
  });

  it("rejects unsupported mime types", () => {
    const file = new File(["MZ"], "virus.exe", { type: "application/x-msdownload" });
    const result = validateFile(file);
    expect("reason" in result).toBe(true);
    if ("reason" in result) expect(result.reason).toContain("Unsupported type");
  });

  it("rejects oversized files", () => {
    const blob = new Uint8Array(MAX_SIZE_BYTES + 1);
    const file = new File([blob], "big.mp4", { type: "video/mp4" });
    const result = validateFile(file);
    expect("reason" in result).toBe(true);
    if ("reason" in result) expect(result.reason).toContain("Too large");
  });

  it("rejects empty files", () => {
    const file = new File([], "empty.pdf", { type: "application/pdf" });
    const result = validateFile(file);
    expect("reason" in result).toBe(true);
    if ("reason" in result) expect(result.reason).toContain("Empty file");
  });

  it("maps extension when the browser sends an empty type", () => {
    const file = new File(["data"], "slides.json", { type: "" });
    const result = validateFile(file);
    expect("reason" in result).toBe(false);
    if (!("reason" in result)) expect(result.mime).toBe("application/json");
  });
});
