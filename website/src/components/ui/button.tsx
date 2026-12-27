import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import type { ButtonHTMLAttributes } from "react";
import { Link as RouterLink, type LinkProps } from "react-router-dom";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-accent text-white hover:bg-accent/90",
        outline: "border border-line bg-white text-ink hover:border-accent hover:text-accent",
        ghost: "text-accent hover:bg-accent-soft",
        warm: "bg-warm text-deep hover:bg-warm/90",
        danger: "border border-bad bg-white text-bad hover:bg-bad hover:text-white",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        default: "h-10 px-4 text-sm",
        lg: "h-11 px-6 text-base",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps): JSX.Element {
  return <button className={clsx(buttonVariants({ variant, size }), className)} {...props} />;
}

export type LinkButtonProps = LinkProps & VariantProps<typeof buttonVariants>;

/** Router-aware styled link (`to` for internal routes, `href` for files). */
export function LinkButton({ className, variant, size, ...props }: LinkButtonProps): JSX.Element {
  return <RouterLink className={clsx(buttonVariants({ variant, size }), className)} {...props} />;
}

export { buttonVariants };
