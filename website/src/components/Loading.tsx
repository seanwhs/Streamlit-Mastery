export default function Loading({ label = "Loading…" }: { label?: string }): JSX.Element {
  return (
    <div className="flex items-center justify-center py-16" role="status" aria-live="polite">
      <div className="text-sm font-medium text-sub">
        <span
          className="mr-2 inline-block h-3 w-3 animate-pulse rounded-full bg-accent"
          aria-hidden="true"
        />
        {label}
      </div>
    </div>
  );
}
