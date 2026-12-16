import { t } from "@/i18n";

/** Nota 0-100 con tono según el nivel: ≥80 bien (amarillo), 60-79 regular (gris), <60 a reforzar (rojo). Nunca solo color: lleva el número. */
export function ScorePill({ score, className = "" }: { score: number | null; className?: string }) {
  if (score === null) return <span className={`text-muted ${className}`}>{t("student.score.none")}</span>;
  const tone =
    score >= 80 ? "bg-accent text-[#141414]" : score >= 60 ? "bg-brand-soft text-ink" : "bg-verb-soft text-danger";
  const label = score >= 80 ? t("student.score.good") : score >= 60 ? t("student.score.fair") : t("student.score.weak");
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-display font-extrabold ${tone} ${className}`}>
      {score}
      <span className="sr-only">, {label}</span>
    </span>
  );
}
