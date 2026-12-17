import { Link } from "react-router-dom";
import { tx } from "@/content/i18n";
import { PATHS } from "@/app/paths";
import { ProgressBar } from "@/components/ProgressBar";
import { MODULES, getLesson } from "@/content";
import { computeAchievements } from "@/data/achievements";
import { scoreOf, weakTopics } from "@/data/stats";
import { formatRelative } from "@/lib/format";
import { moduleTitle, t } from "@/i18n";
import { Achievements } from "./Achievements";
import { MODULE_THEME } from "./moduleTheme";
import { useMyProgress } from "./useMyProgress";

export function ProgressPage() {
  const data = useMyProgress();
  if (!data) return null;
  const { stats, runs, attempts, user } = data;

  const weak = weakTopics(attempts, 3);
  const history = [...runs].sort((a, b) => b.completedAt.localeCompare(a.completedAt)).slice(0, 8);

  return (
    <div className="animate-rise">
      <h1 className="text-3xl font-extrabold sm:text-4xl">{t("student.progress.title")}</h1>
      <p className="mt-2 max-w-xl text-muted">{t(user.role === "learner" ? "student.progress.privacyLearner" : "student.progress.privacy")}</p>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section aria-labelledby="by-module" className="rounded-panel border border-line bg-surface p-6 shadow-lift">
          <h2 id="by-module" className="text-xl font-bold">
            {t("student.progress.byModule")}
          </h2>
          <ul className="mt-5 space-y-5">
            {MODULES.map((m) => {
              const s = stats.byModule[m.id];
              const theme = MODULE_THEME[m.id];
              return (
                <li key={m.id}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="font-semibold">{moduleTitle(m.id)}</span>
                    <span className="text-sm text-muted">
                      {s.avg !== null ? t("student.progress.doneAvg", { done: s.done, total: s.total, avg: s.avg }) : `${s.done}/${s.total}`}
                    </span>
                  </div>
                  <ProgressBar value={Math.round((s.done / s.total) * 100)} barClass={theme.bar} label={t("student.progressIn", { name: moduleTitle(m.id) })} />
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="weak" className="rounded-panel border border-line bg-surface p-6 shadow-lift">
          <h2 id="weak" className="text-xl font-bold">
            {t("student.progress.weakTitle")}
          </h2>
          {weak.length === 0 ? (
            <p className="mt-4 text-muted">{t("student.progress.weakEmpty")}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {weak.map((w) => {
                const ref = getLesson(w.moduleId, w.lessonId);
                if (!ref) return null;
                return (
                  <li key={`${w.moduleId}/${w.lessonId}`}>
                    <Link
                      to={`${PATHS.student}/modulos/${w.moduleId}/${w.lessonId}`}
                      className="flex items-center justify-between gap-3 rounded-control bg-verb-soft p-4 transition hover:brightness-95"
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold leading-snug">{tx(ref.lesson.title)}</span>
                        <span className="text-sm text-muted">{moduleTitle(ref.module.id)}</span>
                      </span>
                      <span className="shrink-0 text-right text-sm">
                        <span className="block font-display text-xl font-extrabold text-danger">{w.errorRate}%</span>
                        <span className="text-muted">
                          {t("student.progress.weakCount", { errors: w.errors, total: w.total })}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="history" className="rounded-panel border border-line bg-surface p-6 shadow-lift lg:col-span-2">
          <h2 id="history" className="text-xl font-bold">
            {t("student.progress.recent")}
          </h2>
          {history.length === 0 ? (
            <p className="mt-4 text-muted">{t("student.progress.recentEmpty")}</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {history.map((run) => {
                const ref = getLesson(run.moduleId, run.lessonId);
                if (!ref) return null;
                const score = scoreOf(run);
                return (
                  <li key={run.id} className="flex items-center gap-4 py-3">
                    <span
                      className={`grid size-11 shrink-0 place-items-center rounded-xl font-display text-lg font-extrabold ${
                        score >= 80 ? "bg-accent text-on-accent" : score >= 50 ? "bg-brand-soft text-ink" : "bg-verb-soft text-danger"
                      }`}
                    >
                      {score}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug">{tx(ref.lesson.title)}</span>
                      <span className="text-sm text-muted">{moduleTitle(ref.module.id)}</span>
                    </span>
                    <span className="shrink-0 text-sm text-muted">{formatRelative(run.completedAt)}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-5">
        <Achievements items={computeAchievements(runs, attempts, stats)} />
      </div>
    </div>
  );
}
