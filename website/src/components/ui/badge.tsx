import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import type { HTMLAttributes } from "react";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
  {
    variants: {
      variant: {
        default: "bg-accent-soft text-accent",
        warm: "bg-[#fff7e6] text-warm",
        good: "bg-[#f1f8f5] text-good",
        bad: "bg-[#fdf6f4] text-bad",
        solid: "bg-accent text-white",
        muted: "bg-surface text-sub",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps): JSX.Element {
  return <span className={clsx(badgeVariants({ variant }), className)} {...props} />;
}
