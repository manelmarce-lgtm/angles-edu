import { useMemo, useState } from "react";
import { tx } from "@/content/i18n";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, RefreshCw } from "lucide-react";
import { PATHS, REVIEW_PATH } from "@/app/paths";
import { Button } from "@/components/Button";
import { ModuleMark } from "@/components/ModuleMark";
import { ProgressRing } from "@/components/ProgressRing";
import { RichText } from "@/components/RichText";
import { moduleTitle, t } from "@/i18n";
import { useToast } from "@/components/Toast";
import { getLesson } from "@/content";
import { saveAttempt } from "@/data/progressRepo";
import { pendingReview, type ReviewItem } from "@/data/review";
import { achievementsFor, announceNewAchievements } from "./achievementToasts";
import { ExerciseView } from "./lesson/ExerciseView";
import { useMyProgress } from "./useMyProgress";

const SESSION_SIZE = 8;

/** Repaso de errores: vuelve a practicar solo los ejercicios que fallaste la última vez. */
export function ReviewPage() {
  const [round, setRound] = useState(0);
  const progress = useMyProgress(round);
  const [started, setStarted] = useState(false);
  const pending = useMemo(() => (progress ? pendingReview(progress.attempts) : []), [progress]);
  if (!progress) return null;

  if (started) {
    return (
      <Session
        key={round}
        items={pending.slice(0, SESSION_SIZE)}
        totalPending={pending.length}
        onDone={() => {
          setStarted(false);
          setRound((r) => r + 1);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-extrabold sm:text-4xl">{t("student.review.title")}</h1>
      <p className="mt-2 max-w-[60ch] text-muted">{t("student.review.intro")}</p>

      {pending.length === 0 ? (
        <section className="mt-8 rounded-panel border border-line bg-surface p-8 text-center shadow-lift">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-accent text-on-accent">
            <Check className="size-8" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-2xl font-bold">{t("student.review.emptyTitle")}</h2>
          <p className="mx-auto mt-2 max-w-[44ch] text-muted">
            {t("student.review.emptyText")}
          </p>
          <Link
            to={`${PATHS.student}/modulos`}
            className="mt-6 inline-flex min-h-12 items-center rounded-control bg-brand px-6 font-semibold text-on-brand transition hover:bg-brand-deep active:scale-[0.98]"
          >
            {t("student.review.toModules")}
          </Link>
        </section>
      ) : (
        <section className="mt-8 rounded-panel border border-line bg-surface p-6 shadow-lift sm:p-8">
          <p className="font-display text-5xl font-extrabold">{pending.length}</p>
          <p className="mt-1 text-muted">{t("student.review.pendingCount", { n: pending.length })}</p>
          <ul className="mt-6 divide-y divide-line border-y border-line" aria-label={t("student.review.byLesson")}>
            {Object.values(
              pending.reduce<Record<string, { moduleId: string; lessonId: string; n: number }>>((acc, p) => {
                const k = `${p.moduleId}/${p.lessonId}`;
                acc[k] = { moduleId: p.moduleId, lessonId: p.lessonId, n: (acc[k]?.n ?? 0) + 1 };
                return acc;
              }, {}),
            ).map(({ moduleId, lessonId, n }) => {
              const ref = getLesson(moduleId, lessonId);
              return (
                <li key={`${moduleId}/${lessonId}`} className="flex items-center gap-3 py-3">
                  <ModuleMark moduleId={moduleId} className="size-4" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug">{tx(ref?.lesson.title ?? "")}</span>
                    <span className="text-sm text-muted">{ref ? moduleTitle(ref.module.id) : ""}</span>
                  </span>
                  <span className="rounded-full bg-brand-soft px-3 py-1 text-sm font-bold">{n}</span>
                </li>
              );
            })}
          </ul>
          <Button type="button" className="mt-6" onClick={() => setStarted(true)}>
            <RefreshCw className="size-4" aria-hidden="true" />
            {t("student.review.start", { n: Math.min(SESSION_SIZE, pending.length) })}
          </Button>
        </section>
      )}
    </div>
  );
}

function Session({ items, totalPending, onDone }: { items: ReviewItem[]; totalPending: number; onDone: () => void }) {
  const progress = useMyProgress();
  const toast = useToast();
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [achievementsBefore] = useState(() => (progress ? achievementsFor(progress.user) : []));
  if (!progress) return null;
  const { user } = progress;
  const total = items.length;
  const finished = index >= total;

  if (finished) {
    const right = results.filter(Boolean).length;
    const left = Math.max(0, totalPending - right);
    return (
      <div className="mx-auto max-w-3xl">
        <div className="rounded-panel border border-line bg-surface p-6 text-center shadow-lift sm:p-10">
          <h1 className="text-2xl font-bold">{t("student.review.doneTitle")}</h1>
          <div className="mt-6 flex justify-center">
            <ProgressRing value={Math.round((right / Math.max(1, total)) * 100)} size={150} stroke={14} />
          </div>
          <p className="mt-5 text-lg">
            <RichText text={t("student.review.score", { right, total })} />{" "}
            {left > 0 ? t("student.review.left", { left }) : t("student.review.noneLeft")}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            {left > 0 && (
              <Button type="button" onClick={onDone}>
                {t("student.review.again")}
              </Button>
            )}
            <Link
              to={PATHS.student}
              className="inline-flex min-h-12 items-center justify-center rounded-control border border-line bg-surface px-6 font-semibold transition hover:border-ink/40 active:scale-[0.98]"
            >
              {t("student.review.home")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const item = items[index];
  const ref = getLesson(item.moduleId, item.lessonId);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-4">
        <Link
          to={REVIEW_PATH}
          onClick={onDone}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-muted transition hover:bg-ink/5 hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("student.exitReview")}
        </Link>
        <ol className="flex flex-1 gap-1.5" aria-label={t("student.exerciseOf", { n: index + 1, total })}>
          {items.map((it, i) => (
            <li
              key={it.exercise.id}
              className={`h-2.5 flex-1 rounded-full transition-colors duration-300 ${
                i < results.length ? (results[i] ? "bg-accent ring-1 ring-ink/20" : "bg-danger") : i === index ? "bg-brand" : "bg-ink/10"
              }`}
            />
          ))}
        </ol>
      </div>
      <section aria-live="polite" className="animate-rise rounded-panel border border-line bg-surface p-5 shadow-lift sm:p-8">
        <p className="mb-5 flex items-center gap-2 text-sm font-semibold text-muted">
          <ModuleMark moduleId={item.moduleId} className="size-3.5" />
          {t("student.review.itemLabel", { title: tx(ref?.lesson.title ?? ""), n: index + 1, total })}
        </p>
        <ExerciseView
          key={item.exercise.id}
          exercise={item.exercise}
          isLast={index === total - 1}
          onResolve={(correct) => {
            saveAttempt(user, { moduleId: item.moduleId, lessonId: item.lessonId, exerciseId: item.exercise.id, correct, review: true });
            setResults((r) => [...r, correct]);
          }}
          onNext={() => {
            if (index === total - 1) announceNewAchievements(user, achievementsBefore, toast);
            setIndex(index + 1);
          }}
        />
      </section>
    </div>
  );
}

