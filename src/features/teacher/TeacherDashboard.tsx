import { useMemo } from "react";
import { Activity, BellRing, Gauge, Printer, UsersRound } from "lucide-react";
import { useAuth } from "@/app/AuthContext";
import { TOTAL_LESSONS } from "@/content";
import { getAllAttempts, getAllRuns } from "@/data/progressRepo";
import { classOverview, summarizeStudents } from "@/data/teacherStats";
import { listStudents } from "@/data/userRepo";
import { firstName } from "@/lib/format";
import { getLocale, t } from "@/i18n";
import { ClassCharts } from "./ClassCharts";
import { StudentTable } from "./StudentTable";

export function TeacherDashboard() {
  const { user } = useAuth();

  // Estas lecturas solo funcionan con rol de profesor: la capa de datos lo comprueba.
  const data = useMemo(() => {
    if (!user) return null;
    const students = listStudents(user);
    const attempts = getAllAttempts(user);
    const summaries = summarizeStudents(students, getAllRuns(user), attempts);
    return { summaries, overview: classOverview(summaries, attempts) };
  }, [user]);

  if (!user || !data) return null;
  const { summaries, overview } = data;

  const kpis = [
    {
      icon: UsersRound,
      label: t("teacher.kpi.students"),
      value: String(overview.students),
      note: t("teacher.kpi.studentsNote", { n: overview.activeThisWeek }),
      tone: "bg-ink text-on-brand",
    },
    {
      icon: Gauge,
      label: t("teacher.kpi.progress"),
      value: `${overview.avgPercent}%`,
      note: t("teacher.kpi.progressNote", { total: TOTAL_LESSONS }),
      tone: "bg-brand-soft text-ink",
    },
    {
      icon: Activity,
      label: t("teacher.kpi.score"),
      value: overview.avgScore === null ? "—" : `${overview.avgScore}`,
      note: t("teacher.kpi.scoreNote"),
      tone: "bg-accent text-on-accent",
    },
    {
      icon: BellRing,
      label: t("teacher.kpi.attention"),
      value: String(overview.needAttention),
      note: t("teacher.kpi.attentionNote"),
      tone: "bg-verb-soft text-danger",
    },
  ];

  return (
    <div className="animate-rise">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{t("teacher.dash.title")}</h1>
          <p className="mt-2 max-w-xl text-muted">
            {t("teacher.dash.intro", { name: firstName(user.name) })}
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex min-h-11 items-center gap-2 rounded-control border border-line bg-surface px-4 text-sm font-semibold transition hover:border-ink/40 active:scale-[0.97]"
        >
          <Printer className="size-4" aria-hidden="true" />
          {t("teacher.dash.print")}
        </button>
      </div>
      <p className="mt-2 hidden text-sm print:block">{t("teacher.dash.printDate", { date: new Date().toLocaleDateString(getLocale(), { dateStyle: "long" }) })}</p>

      <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label={t("teacher.dash.summaryLabel")}>
        {kpis.map(({ icon: Icon, label, value, note, tone }) => (
          <li key={label} className="rounded-panel border border-line bg-surface p-5 shadow-lift">
            <div className="flex items-center gap-3">
              <span className={`grid size-10 place-items-center rounded-xl ${tone}`}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <p className="text-sm font-semibold text-muted">{label}</p>
            </div>
            <p className="mt-4 font-display text-4xl font-extrabold">{value}</p>
            <p className="mt-1 text-sm text-muted">{note}</p>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        <ClassCharts summaries={summaries} overview={overview} />
      </div>

      <div className="mt-8">
        <StudentTable summaries={summaries} />
      </div>
    </div>
  );
}
