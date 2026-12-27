/**
 * Validation rules for the content uploader (library). MIT licensed.
 */
export const ACCEPTED_TYPES: Record<string, string> = {
  "application/pdf": "PDF document",
  "text/markdown": "Markdown document",
  "text/plain": "Plain text",
  "application/json": "JSON manifest",
  "image/png": "PNG image",
  "image/jpeg": "JPEG image",
  "image/webp": "WebP image",
  "video/mp4": "MP4 video",
  "audio/mpeg": "MP3 audio",
};

export const MAX_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export interface ValidatedFile {
  id: string;
  name: string;
  mime: string;
  size: number;
  addedAt: string;
  blob: Blob;
  /** data-URL snapshot taken while the File is fresh; keeps manifest
   * export/import reliable even when structured cloning loses the Blob
   * prototype (jsdom, some browsers with private-mode restrictions). */
  dataUrl?: string;
}

export interface ValidationFailure {
  name: string;
  reason: string;
}

export function validateFile(file: File): ValidatedFile | ValidationFailure {
  if (!(file.type in ACCEPTED_TYPES) && file.type !== "") {
    return {
      name: file.name,
      reason: `Unsupported type “${file.type || "unknown"}”. Accepted: PDF, Markdown, JSON, images (PNG/JPEG/WebP), MP4, MP3.`,
    };
  }
  if (file.type === "" && !/\.(md|txt|json|pdf)$/i.test(file.name)) {
    return {
      name: file.name,
      reason: "Unknown file type — the extension does not map to an accepted document or media type.",
    };
  }
  if (file.size > MAX_SIZE_BYTES) {
    return {
      name: file.name,
      reason: `Too large (${(file.size / 1024 / 1024).toFixed(1)} MB). The limit is 25 MB per file.`,
    };
  }
  if (file.size === 0) {
    return { name: file.name, reason: "Empty file." };
  }
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    name: file.name,
    mime: file.type || guessMime(file.name),
    size: file.size,
    addedAt: new Date().toISOString(),
    blob: file,
  };
}

function guessMime(name: string): string {
  if (/\.md$/i.test(name)) return "text/markdown";
  if (/\.txt$/i.test(name)) return "text/plain";
  if (/\.json$/i.test(name)) return "application/json";
  if (/\.pdf$/i.test(name)) return "application/pdf";
  if (/\.png$/i.test(name)) return "image/png";
  if (/\.jpe?g$/i.test(name)) return "image/jpeg";
  if (/\.webp$/i.test(name)) return "image/webp";
  if (/\.mp4$/i.test(name)) return "video/mp4";
  if (/\.mp3$/i.test(name)) return "audio/mpeg";
  return "application/octet-stream";
}
