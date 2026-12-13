import { Link } from "react-router-dom";
import { PATHS } from "@/app/paths";
import { ProgressBar } from "@/components/ProgressBar";
import { MODULES, getLesson } from "@/content";
import { computeAchievements } from "@/data/achievements";
import { scoreOf, weakTopics } from "@/data/stats";
import { formatRelative } from "@/lib/format";
import { Achievements } from "./Achievements";
import { MODULE_THEME } from "./moduleTheme";
import { useMyProgress } from "./useMyProgress";

export function ProgressPage() {
  const data = useMyProgress();
  if (!data) return null;
  const { stats, runs, attempts } = data;

  const weak = weakTopics(attempts, 3);
  const history = [...runs].sort((a, b) => b.completedAt.localeCompare(a.completedAt)).slice(0, 8);

  return (
    <div className="animate-rise">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Mi progreso</h1>
      <p className="mt-2 max-w-xl text-muted">Solo tú puedes ver estos datos, además de tu profesor.</p>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section aria-labelledby="by-module" className="rounded-panel border border-line bg-surface p-6 shadow-lift">
          <h2 id="by-module" className="text-xl font-bold">
            Por módulo
          </h2>
          <ul className="mt-5 space-y-5">
            {MODULES.map((m) => {
              const s = stats.byModule[m.id];
              const theme = MODULE_THEME[m.id];
              return (
                <li key={m.id}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="font-semibold">{m.title}</span>
                    <span className="text-sm text-muted">
                      {s.done}/{s.total}
                      {s.avg !== null ? ` · nota ${s.avg}` : ""}
                    </span>
                  </div>
                  <ProgressBar value={Math.round((s.done / s.total) * 100)} barClass={theme.bar} label={`Progreso en ${m.title}`} />
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="weak" className="rounded-panel border border-line bg-surface p-6 shadow-lift">
          <h2 id="weak" className="text-xl font-bold">
            Dónde más fallas
          </h2>
          {weak.length === 0 ? (
            <p className="mt-4 text-muted">Todavía no tienes errores registrados. Completa lecciones para ver aquí tus puntos débiles.</p>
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
                        <span className="block font-semibold leading-snug">{ref.lesson.title}</span>
                        <span className="text-sm text-muted">{ref.module.title}</span>
                      </span>
                      <span className="shrink-0 text-right text-sm">
                        <span className="block font-display text-xl font-extrabold text-danger">{w.errorRate}%</span>
                        <span className="text-muted">
                          {w.errors} de {w.total} fallos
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
            Actividad reciente
          </h2>
          {history.length === 0 ? (
            <p className="mt-4 text-muted">Cuando completes una lección aparecerá aquí.</p>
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
                      <span className="block truncate font-semibold">{ref.lesson.title}</span>
                      <span className="text-sm text-muted">{ref.module.title}</span>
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
