import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

type Variant = "brand" | "ink" | "accent" | "outline" | "ghost";

const VARIANTS: Record<Variant, string> = {
  brand: "bg-brand text-on-brand hover:bg-brand-deep shadow-[0_6px_16px_-10px_var(--color-brand)]",
  ink: "bg-ink text-on-brand hover:opacity-90 shadow-[0_6px_16px_-10px_var(--color-ink)]",
  accent: "bg-accent text-on-accent border border-[#141414]/15 hover:brightness-95 shadow-[0_8px_20px_-12px_rgb(255_221_51/0.9)]",
  outline: "bg-surface text-ink border border-line hover:border-ink/40 hover:bg-brand-wash",
  ghost: "text-ink hover:bg-ink/5",
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  block?: boolean;
}

export function Button({
  variant = "brand",
  loading = false,
  block = false,
  className = "",
  disabled,
  children,
  ...rest
}: Props) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5 font-semibold transition duration-150 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100 ${VARIANTS[variant]} ${block ? "w-full" : ""} ${className}`}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
