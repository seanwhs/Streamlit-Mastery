import { clsx } from "clsx";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>): JSX.Element {
  return (
    <input
      className={clsx(
        "h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink placeholder:text-sub/60 focus:border-accent focus:outline-none",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>): JSX.Element {
  return (
    <textarea
      className={clsx(
        "w-full rounded-lg border border-line bg-white p-3 font-mono text-xs text-ink focus:border-accent focus:outline-none",
        className,
      )}
      {...props}
    />
  );
}
