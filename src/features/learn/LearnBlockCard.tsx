import { Link } from "react-router-dom";
import { tx } from "@/content/i18n";
import { ArrowRight, Check, X } from "lucide-react";
import { PATHS } from "@/app/paths";
import { useAuth } from "@/app/AuthContext";
import { RichText } from "@/components/RichText";
import { SpeakButton } from "@/components/SpeakButton";
import { getLesson } from "@/content";
import type { LearnBlock, ModuleId } from "@/content/types";
import { LEARNING_ROLES } from "@/data/types";
import { t } from "@/i18n";

/** Un bloque de teoría: regla, esquema, ejemplos, error típico y enlace para practicarlo. */
export function LearnBlockCard({ moduleId, block, highlight = false }: { moduleId: ModuleId; block: LearnBlock; highlight?: boolean }) {
  const { user } = useAuth();
  const canPractice = !!user && LEARNING_ROLES.includes(user.role);
  const lesson = block.practice ? getLesson(moduleId, block.practice)?.lesson : undefined;

  return (
    <article
      id={`b-${block.id}`}
      aria-labelledby={`h-${block.id}`}
      className={`scroll-mt-24 rounded-panel border bg-surface p-6 shadow-lift transition-colors sm:p-8 ${highlight ? "border-ink" : "border-line"}`}
    >
      <h2 id={`h-${block.id}`} className="text-2xl font-extrabold sm:text-[1.75rem]">
        {tx(block.title)}
      </h2>
      <p className="mt-3 max-w-[68ch] text-lg leading-relaxed">
        <RichText text={tx(block.rule)} />
      </p>

      {block.pattern && (
        <p className="mt-4 inline-block max-w-full rounded-lg bg-accent px-3.5 py-2 font-mono text-sm font-semibold leading-snug text-[#141414]">
          <span className="sr-only">{t("learn.pattern")}: </span>
          {block.pattern}
        </p>
      )}

      <h3 className="mt-6 text-sm font-semibold text-muted">{t("learn.examples")}</h3>
      <ul className="mt-2 divide-y divide-line rounded-control border border-line">
        {block.examples.map((ex) => (
          <li key={ex.en} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p lang="en" className="font-display text-lg font-bold leading-snug">
                {ex.en}
              </p>
              <p className="text-sm text-muted">{ex.es}</p>
            </div>
            <SpeakButton text={ex.en} label={t("learn.speak")} />
          </li>
        ))}
      </ul>

      {block.mistake && (
        <div className="mt-5 rounded-control bg-paper p-4">
          <h3 className="text-sm font-semibold text-muted">{t("learn.mistake")}</h3>
          <p lang="en" className="mt-2 flex items-start gap-2.5 text-lg">
            <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-danger text-on-danger">
              <X className="size-3.5" aria-hidden="true" />
            </span>
            <span>
              <span className="sr-only">{t("learn.wrong")}: </span>
              <span className="text-danger line-through decoration-2">{block.mistake.wrong}</span>
            </span>
          </p>
          <p lang="en" className="mt-1.5 flex items-start gap-2.5 text-lg font-semibold">
            <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-accent text-[#141414]">
              <Check className="size-3.5" aria-hidden="true" />
            </span>
            <span>
              <span className="sr-only">{t("learn.right")}: </span>
              {block.mistake.right}
            </span>
          </p>
          <p className="mt-2 text-sm text-muted">{tx(block.mistake.why)}</p>
        </div>
      )}

      {lesson &&
        (canPractice ? (
          <Link
            to={`${PATHS.student}/modulos/${moduleId}/${lesson.id}`}
            aria-label={t("learn.practiceAria", { lesson: tx(lesson.title) })}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-5 font-semibold text-on-brand transition hover:opacity-90 active:scale-[0.97]"
          >
            {t("learn.practice")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          !user && (
            <Link
              to={PATHS.register}
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-ink px-5 font-semibold transition hover:bg-ink/5 active:scale-[0.97]"
            >
              {t("learn.practiceGuest")}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )
        ))}
    </article>
  );
}
