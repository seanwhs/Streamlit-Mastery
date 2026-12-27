import Uploader from "../components/Uploader";

export default function LibraryPage(): JSX.Element {
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-ink">Content library</h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-sub">
        Bring your own material into the portal: books, docs, comics, videos, slides, guides and
        stories. Files are validated, stored in IndexedDB on this device, and can be exported or
        re-imported as a JSON manifest. Nothing is uploaded to any server.
      </p>
      <div className="mt-6">
        <Uploader />
      </div>
    </div>
  );
}
