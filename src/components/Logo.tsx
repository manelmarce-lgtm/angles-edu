import { t } from "@/i18n";

/** Marca: tres barras que son, a la vez, sujeto, verbo y objeto de una frase. */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="var(--color-night)" />
      <rect x="12" y="14" width="24" height="10" rx="5" fill="var(--color-subject)" />
      <rect x="12" y="27" width="40" height="10" rx="5" fill="var(--color-verb)" />
      <rect x="12" y="40" width="30" height="10" rx="5" fill="var(--color-object)" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="font-display text-2xl font-extrabold tracking-tight">{t("app.name")}</span>
    </span>
  );
}
