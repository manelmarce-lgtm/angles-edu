import { Link } from "react-router-dom";
import { PATHS } from "@/app/paths";
import { ProgressBar } from "@/components/ProgressBar";
import { MODULES } from "@/content";
import { MODULE_THEME } from "./moduleTheme";
import { useMyProgress } from "./useMyProgress";

export function ModulesPage() {
  const data = useMyProgress();
  if (!data) return null;
  const { stats } = data;

  return (
    <div className="animate-rise">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Módulos</h1>
      <p className="mt-2 max-w-xl text-muted">
        Cinco bloques con teoría breve y ejercicios con corrección al instante. Puedes empezar por el que quieras.
      </p>

      <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((m) => {
          const theme = MODULE_THEME[m.id];
          const s = stats.byModule[m.id];
          const Icon = theme.icon;
          const percent = Math.round((s.done / s.total) * 100);
          return (
            <li key={m.id}>
              <Link
                to={`${PATHS.student}/modulos/${m.id}`}
                className="flex h-full flex-col rounded-panel border border-line bg-surface p-6 shadow-lift transition hover:-translate-y-0.5 hover:border-ink/30"
              >
                <span className={`grid size-14 place-items-center rounded-2xl ${theme.tile}`}>
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-2xl font-bold">{m.title}</h2>
                <p className="mt-1.5 flex-1 text-muted">{m.tagline}</p>
                <div className="mt-5">
                  <ProgressBar value={percent} barClass={theme.bar} label={`Progreso en ${m.title}`} />
                  <p className="mt-2 flex justify-between text-sm text-muted">
                    <span>
                      {s.done} de {s.total} lecciones
                    </span>
                    <span>{s.avg !== null ? `Nota media ${s.avg}` : `Nivel ${m.level}`}</span>
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
