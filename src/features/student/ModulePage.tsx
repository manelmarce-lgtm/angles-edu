import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, ChevronRight } from "lucide-react";
import { PATHS } from "@/app/paths";
import { ProgressBar } from "@/components/ProgressBar";
import { getModule, lessonKey } from "@/content";
import { scoreOf } from "@/data/stats";
import { ContentNotFound } from "./ContentNotFound";
import { MODULE_THEME } from "./moduleTheme";
import { useMyProgress } from "./useMyProgress";

export function ModulePage() {
  const { moduleId } = useParams();
  const data = useMyProgress();
  const module = getModule(moduleId);
  if (!module) return <ContentNotFound />;
  if (!data) return null;

  const theme = MODULE_THEME[module.id];
  const Icon = theme.icon;
  const s = data.stats.byModule[module.id];

  return (
    <div className="animate-rise">
      <Link
        to={`${PATHS.student}/modulos`}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl text-sm font-semibold text-muted transition hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Todos los módulos
      </Link>

      <header className="mt-3 flex items-start gap-5">
        <span className={`grid size-16 shrink-0 place-items-center rounded-2xl ${theme.tile}`}>
          <Icon className="size-8" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{module.title}</h1>
          <p className="mt-1 text-muted">{module.tagline}</p>
          <div className="mt-4 max-w-sm">
            <ProgressBar value={Math.round((s.done / s.total) * 100)} barClass={theme.bar} label={`Progreso en ${module.title}`} />
            <p className="mt-1.5 text-sm text-muted">
              {s.done} de {s.total} lecciones{s.avg !== null ? ` · nota media ${s.avg}` : ""}
            </p>
          </div>
        </div>
      </header>

      <ol className="mt-8 space-y-3">
        {module.lessons.map((lesson, i) => {
          const run = data.stats.latest.get(lessonKey(module.id, lesson.id));
          return (
            <li key={lesson.id}>
              <Link
                to={`${PATHS.student}/modulos/${module.id}/${lesson.id}`}
                className="group flex items-center gap-4 rounded-panel border border-line bg-surface p-5 shadow-lift transition hover:border-ink/30 sm:p-6"
              >
                <span
                  className={`grid size-11 shrink-0 place-items-center rounded-full font-display text-lg font-bold ${
                    run ? "bg-accent text-on-accent" : "bg-ink/5 text-muted"
                  }`}
                >
                  {run ? <Check className="size-5" aria-hidden="true" /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl font-bold leading-snug">{lesson.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">{lesson.summary}</span>
                  <span className="mt-1 block text-xs text-muted">
                    {lesson.minutes} min · {lesson.exercises.length} ejercicios
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  {run ? (
                    <>
                      <span className="block font-display text-2xl font-extrabold">{scoreOf(run)}</span>
                      <span className="text-xs font-semibold text-brand-deep">Repetir</span>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-deep">
                      Empezar
                      <ChevronRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
