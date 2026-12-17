import { Link } from "react-router-dom";
import { tx } from "@/content/i18n";
import { ArrowRight, ChevronRight, Flame, RefreshCw, Target, Trophy } from "lucide-react";
import { PATHS, REVIEW_PATH } from "@/app/paths";
import { ProgressBar } from "@/components/ProgressBar";
import { ProgressRing } from "@/components/ProgressRing";
import { MODULES } from "@/content";
import { computeAchievements } from "@/data/achievements";
import { pendingReview } from "@/data/review";
import type { NextLesson } from "@/data/stats";
import { firstName } from "@/lib/format";
import { getLocale, moduleTitle, t, type MessageKey } from "@/i18n";
import { MODULE_THEME } from "./moduleTheme";
import { useMyProgress } from "./useMyProgress";

const REASON: Record<NextLesson["reason"], MessageKey> = {
  start: "student.dashboard.reason.start",
  continue: "student.dashboard.reason.continue",
  next: "student.dashboard.reason.next",
  review: "student.dashboard.reason.review",
};

export function StudentDashboard() {
  const weekday = new Intl.DateTimeFormat(getLocale(), { weekday: "narrow" });
  const data = useMyProgress();
  if (!data) return null;
  const { user, stats, runs, attempts } = data;
  const { next } = stats;
  const pending = pendingReview(attempts).length;
  const achievements = computeAchievements(runs, attempts, stats);
  const unlocked = achievements.filter((a) => a.unlocked).length;

  const subtitle =
    stats.completedLessons === 0
      ? t("student.dashboard.subtitle.empty")
      : stats.streak > 0
        ? t(stats.week[6].active ? "student.dashboard.subtitle.streakToday" : "student.dashboard.subtitle.streakKeep", { n: stats.streak })
        : t("student.dashboard.subtitle.stopped");

  return (
    <div className="animate-rise">
      <h1 className="text-3xl font-extrabold sm:text-4xl">{t("student.dashboard.greeting", { name: firstName(user.name) })}</h1>
      <p className="mt-2 max-w-xl text-muted">{subtitle}</p>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Siguiente lección */}
        {next && (
          <section
            aria-labelledby="next-title"
            className="on-brand relative flex flex-col justify-between overflow-hidden rounded-panel bg-night p-6 text-white sm:p-8 lg:col-span-2"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent 0, transparent 47px, rgb(255 255 255 / 0.06) 47px, rgb(255 255 255 / 0.06) 48px)",
            }}
          >
            <div>
              <p className="text-sm font-semibold text-white/85">{t(REASON[next.reason])}</p>
              <h2 id="next-title" className="mt-2 max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl">
                {tx(next.lesson.title)}
              </h2>
              <p className="mt-3 max-w-md text-white/90">{tx(next.lesson.summary)}</p>
              <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-white/90">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 font-semibold text-[#141414]">
                  <span className="size-2.5 rounded-full bg-[#141414]" aria-hidden="true" />
                  {moduleTitle(next.module.id)}
                </span>
                <span>
                  {t("student.lessonMeta", { minutes: next.lesson.minutes, n: next.lesson.exercises.length })}
                </span>
              </p>
            </div>
            <Link
              to={`${PATHS.student}/modulos/${next.module.id}/${next.lesson.id}`}
              className="mt-8 inline-flex min-h-12 w-fit items-center gap-2 rounded-control bg-accent px-6 font-bold text-on-accent shadow-[0_8px_20px_-10px_rgb(0_0_0/0.5)] transition hover:brightness-95 active:scale-[0.98]"
            >
              {next.reason === "start" ? t("student.dashboard.cta.start") : next.reason === "review" ? t("student.dashboard.cta.review") : t("student.continue")}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </section>
        )}

        {/* Avance global */}
        <section aria-labelledby="progress-title" className="flex flex-col items-center rounded-panel border border-line bg-surface p-6 text-center shadow-lift">
          <h2 id="progress-title" className="text-xl font-bold">
            {t("student.dashboard.progress.title")}
          </h2>
          <div className="mt-4">
            <ProgressRing value={stats.percent} size={136} stroke={14}>
              <span className="font-display text-4xl font-extrabold">{stats.percent}%</span>
            </ProgressRing>
          </div>
          <p className="mt-4 text-sm text-muted">
            {t("student.dashboard.progress.completed", { done: stats.completedLessons, total: stats.totalLessons })}
          </p>
        </section>

        {/* Racha */}
        <section aria-labelledby="streak-title" className="rounded-panel border border-line bg-surface p-6 shadow-lift lg:col-span-2">
          <div className="flex items-center gap-4">
            <span className={`grid size-14 place-items-center rounded-2xl ${stats.streak > 0 ? "bg-accent text-on-accent" : "bg-ink/5 text-muted"}`}>
              <Flame className="size-8" aria-hidden="true" />
            </span>
            <div>
              <h2 id="streak-title" className="text-xl font-bold">
                {t("student.dashboard.streak.title")}
              </h2>
              <p className="text-muted">
                <span className="font-display text-3xl font-extrabold text-ink">{stats.streak}</span>{" "}
                {t("student.dashboard.streak.days", { n: stats.streak })}
              </p>
              <p className="mt-1 text-sm text-muted">{t("student.dashboard.streak.help")}</p>
            </div>
          </div>
          <ol className="mt-5 grid grid-cols-7 gap-2" aria-label={t("student.dashboard.week.aria")}>
            {stats.week.map(({ date, active }, i) => (
              <li key={i} className="flex flex-col items-center gap-1.5">
                <span
                  className={`grid size-10 place-items-center rounded-full text-sm font-bold sm:size-11 ${
                    active ? "bg-accent text-on-accent" : "bg-ink/5 text-muted"
                  } ${i === 6 ? "ring-2 ring-brand ring-offset-2 ring-offset-surface" : ""}`}
                >
                  {active ? "✓" : ""}
                  <span className="sr-only">
                    {t(active ? "student.dashboard.week.active" : "student.dashboard.week.inactive", { day: date.toLocaleDateString(getLocale(), { weekday: "long" }) })}
                  </span>
                </span>
                <span className="text-sm font-semibold uppercase text-muted" aria-hidden="true">
                  {weekday.format(date)}
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* Nota media */}
        <section aria-labelledby="avg-title" className="rounded-panel border border-line bg-surface p-6 shadow-lift">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-object-soft text-ink">
              <Target className="size-5" aria-hidden="true" />
            </span>
            <h2 id="avg-title" className="text-xl font-bold">
              {t("student.dashboard.avg.title")}
            </h2>
          </div>
          {stats.avgScore === null ? (
            <p className="mt-4 text-muted">{t("student.dashboard.avg.empty")}</p>
          ) : (
            <>
              <p className="mt-4">
                <span className="font-display text-5xl font-extrabold">{stats.avgScore}</span>
                <span className="text-muted"> / 100</span>
              </p>
              <p className="mt-1 text-sm text-muted">{t("student.dashboard.avg.note")}</p>
            </>
          )}
        </section>
      </div>

      {/* Repaso y logros */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section aria-labelledby="review-title" className="rounded-panel border border-line bg-surface p-6 shadow-lift">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-ink text-on-brand">
              <RefreshCw className="size-5" aria-hidden="true" />
            </span>
            <h2 id="review-title" className="text-xl font-bold">
              {t("student.dashboard.review.title")}
            </h2>
          </div>
          {pending === 0 ? (
            <p className="mt-4 text-muted">{t("student.dashboard.review.none")}</p>
          ) : (
            <p className="mt-4">
              <span className="font-display text-5xl font-extrabold">{pending}</span>
              <span className="text-muted"> {t("student.dashboard.review.pending", { n: pending })}</span>
            </p>
          )}
          <Link
            to={REVIEW_PATH}
            className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
          >
            {pending === 0 ? t("student.dashboard.review.open") : t("student.dashboard.review.now")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>

        <section aria-labelledby="ach-mini" className="rounded-panel border border-line bg-surface p-6 shadow-lift lg:col-span-2">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-accent text-on-accent">
              <Trophy className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="ach-mini" className="text-xl font-bold">
                {t("student.ach.title")}
              </h2>
              <p className="text-sm text-muted">
                {t("student.ach.count", { done: unlocked, total: achievements.length })}
              </p>
            </div>
          </div>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={t("student.ach.title")}>
            {achievements.map((a) => (
              <li
                key={a.id}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${a.unlocked ? "bg-accent text-on-accent" : "bg-ink/5 text-muted"}`}
              >
                {a.title}
                <span className="sr-only">{a.unlocked ? t("student.ach.srDone") : t("student.ach.srPending")}</span>
              </li>
            ))}
          </ul>
          <Link
            to={`${PATHS.student}/progreso`}
            className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
          >
            {t("student.dashboard.achLink")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      </div>

      {/* Módulos */}
      <section aria-labelledby="modules-title" className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 id="modules-title" className="text-2xl font-bold">
            {t("student.dashboard.modulesTitle")}
          </h2>
          <Link to={`${PATHS.student}/modulos`} className="inline-flex min-h-10 items-center text-sm font-semibold text-brand-deep underline underline-offset-4">
            {t("student.dashboard.modulesAll")}
          </Link>
        </div>
        <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 md:[&>li:last-child:nth-child(odd)]:col-span-2">
          {MODULES.map((m) => {
            const theme = MODULE_THEME[m.id];
            const s = stats.byModule[m.id];
            const Icon = theme.icon;
            return (
              <li key={m.id}>
                <Link
                  to={`${PATHS.student}/modulos/${m.id}`}
                  className="group flex items-center gap-4 rounded-control border border-line bg-surface p-4 transition hover:border-ink/30 hover:shadow-lift"
                >
                  <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${theme.tile}`}>
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-lg font-bold leading-snug">{moduleTitle(m.id)}</span>
                      <span className="shrink-0 text-sm text-muted">
                        {s.done}/{s.total}
                      </span>
                    </span>
                    <span className="mt-2 block">
                      <ProgressBar value={Math.round((s.done / s.total) * 100)} barClass={theme.bar} label={t("student.progressIn", { name: moduleTitle(m.id) })} />
                    </span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-muted transition group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
