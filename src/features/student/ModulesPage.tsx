import { Link } from "react-router-dom";
import { PATHS } from "@/app/paths";
import { ProgressBar } from "@/components/ProgressBar";
import { MODULES } from "@/content";
import { moduleTagline, moduleTitle, t } from "@/i18n";
import { MODULE_THEME } from "./moduleTheme";
import { useMyProgress } from "./useMyProgress";

export function ModulesPage() {
  const data = useMyProgress();
  if (!data) return null;
  const { stats } = data;

  return (
    <div className="animate-rise">
      <h1 className="text-3xl font-extrabold sm:text-4xl">{t("student.modules.title")}</h1>
      <p className="mt-2 max-w-xl text-muted">
        {t("student.modules.intro", { n: MODULES.length })}
      </p>
      <p className="mt-2 max-w-xl text-sm text-muted">{t("student.modules.levels")}</p>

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
                <h2 className="mt-5 text-2xl font-bold">{moduleTitle(m.id)}</h2>
                <p className="mt-1.5 flex-1 text-muted">{moduleTagline(m.id)}</p>
                <div className="mt-5">
                  <ProgressBar value={percent} barClass={theme.bar} label={t("student.progressIn", { name: moduleTitle(m.id) })} />
                  <p className="mt-2 flex justify-between text-sm text-muted">
                    <span>
                      {t("student.lessonsDone", { done: s.done, total: s.total })}
                    </span>
                    <span>{s.avg !== null ? t("student.modules.avg", { avg: s.avg }) : t("student.modules.level", { level: m.level })}</span>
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
