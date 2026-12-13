import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowUp, ChevronRight, Download, Search } from "lucide-react";
import { useCurrentUser } from "@/app/AuthContext";
import { useToast } from "@/components/Toast";
import { getAllNotes } from "@/data/notesRepo";
import { toCsv, downloadFile } from "@/lib/csv";
import { PATHS } from "@/app/paths";
import { Avatar } from "@/components/Avatar";
import { ScorePill } from "@/components/ScorePill";
import { MODULES, getLesson } from "@/content";
import { INACTIVE_DAYS, type StudentFlag, type StudentSummary } from "@/data/teacherStats";
import { formatRelative } from "@/lib/format";
import { ModuleMark } from "@/components/ModuleMark";

type SortKey = "name" | "progress" | "score" | "login";

const FLAG_TEXT: Record<StudentFlag, { text: string; tone: string }> = {
  inactive: { text: `Sin entrar ${INACTIVE_DAYS}+ días`, tone: "bg-accent text-on-accent" },
  low: { text: "Nota baja", tone: "bg-verb-soft text-danger" },
  new: { text: "Sin actividad", tone: "bg-brand-soft text-ink" },
};

export const studentPath = (id: string) => `${PATHS.teacher}/estudiantes/${id}`;

function Flags({ flags }: { flags: StudentFlag[] }) {
  return (
    <>
      {flags.map((f) => (
        <span key={f} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${FLAG_TEXT[f].tone}`}>
          {FLAG_TEXT[f].text}
        </span>
      ))}
    </>
  );
}

function WeakChips({ s }: { s: StudentSummary }) {
  if (s.weak.length === 0) return <span className="text-sm text-muted">{s.flags.includes("new") ? "Aún sin datos" : "Sin fallos"}</span>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {s.weak.map((w) => {
        const ref = getLesson(w.moduleId, w.lessonId);
        if (!ref) return null;
        return (
          <li
            key={`${w.moduleId}/${w.lessonId}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-ink/5 px-2.5 py-1 text-xs font-semibold"
            title={`${ref.module.title}: ${w.errors} de ${w.total} respuestas incorrectas`}
          >
            <ModuleMark moduleId={w.moduleId} className="size-2.5" />
            {ref.lesson.title}
            <span className="text-muted">{w.errorRate}%</span>
          </li>
        );
      })}
    </ul>
  );
}

export function StudentTable({ summaries }: { summaries: StudentSummary[] }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const user = useCurrentUser();
  const toast = useToast();
  const [onlyAttention, setOnlyAttention] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "name", dir: "asc" });

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = summaries.filter(
      (s) =>
        (!q || s.student.name.toLowerCase().includes(q) || s.student.email.toLowerCase().includes(q)) &&
        (!onlyAttention || s.flags.includes("inactive") || s.flags.includes("low")),
    );
    const value = (s: StudentSummary): number | string => {
      switch (sort.key) {
        case "name":
          return s.student.name.toLowerCase();
        case "progress":
          return s.stats.completedLessons;
        case "score":
          return s.stats.avgScore ?? -1;
        case "login":
          return s.student.lastLoginAt ? new Date(s.student.lastLoginAt).getTime() : 0;
      }
    };
    const sign = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const va = value(a);
      const vb = value(b);
      return (va < vb ? -1 : va > vb ? 1 : 0) * sign;
    });
  }, [summaries, query, onlyAttention, sort]);

  /** Exporta lo que se ve en la tabla (con el filtro y el orden actuales). */
  function exportCsv() {
    const notes = getAllNotes(user);
    const lessonName = (moduleId: string, lessonId: string) => getLesson(moduleId, lessonId)?.lesson.title ?? lessonId;
    const csv = toCsv(
      ["Nombre", "Correo", "Lecciones completadas", "Avance (%)", "Módulos completados", "Nota media", "Racha (días)", "Última conexión", "Alertas", "Temas donde más falla", "Nota del profesor"],
      rows.map((s) => [
        s.student.name,
        s.student.email,
        s.stats.completedLessons,
        s.stats.percent,
        s.modulesCompleted,
        s.stats.avgScore,
        s.stats.streak,
        s.student.lastLoginAt ? new Date(s.student.lastLoginAt).toLocaleString("es-ES") : "Nunca",
        s.flags.map((f) => FLAG_TEXT[f].text).join(", "),
        s.weak.map((w) => `${lessonName(w.moduleId, w.lessonId)} (${w.errorRate}%)`).join(", "),
        notes[s.student.id]?.text ?? "",
      ]),
    );
    const day = new Date().toISOString().slice(0, 10);
    downloadFile(`progreso-estudiantes-${day}.csv`, csv);
    toast(`Exportados ${rows.length} ${rows.length === 1 ? "estudiante" : "estudiantes"} a CSV.`);
  }

  function toggle(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "name" ? "asc" : "desc" }));
  }

  const Th = ({ k, children, className = "" }: { k: SortKey; children: string; className?: string }) => (
    <th
      scope="col"
      aria-sort={sort.key === k ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
      className={`px-4 py-3 text-left font-semibold ${className}`}
    >
      <button type="button" onClick={() => toggle(k)} className="inline-flex min-h-10 items-center gap-1 rounded-md px-1 hover:text-brand-deep">
        {children}
        {sort.key === k && (sort.dir === "asc" ? <ArrowUp className="size-3.5" aria-hidden="true" /> : <ArrowDown className="size-3.5" aria-hidden="true" />)}
      </button>
    </th>
  );

  return (
    <section aria-labelledby="students-title" className="rounded-panel border border-line bg-surface shadow-lift">
      <div className="flex flex-col gap-4 p-6 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="students-title" className="text-2xl font-bold">
            Estudiantes
          </h2>
          <p className="mt-1 text-sm text-muted">Toca un estudiante para ver su evolución por módulo.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block">
            <span className="sr-only">Buscar estudiante</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre"
              className="min-h-11 w-full rounded-control border border-line bg-paper pl-10 pr-4 text-sm focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15 sm:w-60"
            />
          </label>
          <label className="inline-flex min-h-11 items-center gap-2.5 text-sm font-semibold">
            <input
              type="checkbox"
              checked={onlyAttention}
              onChange={(e) => setOnlyAttention(e.target.checked)}
              className="size-5 shrink-0 rounded accent-brand"
            />
            Solo los que necesitan atención
          </label>
          <button
            type="button"
            onClick={exportCsv}
            disabled={rows.length === 0}
            className="no-print inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-line px-4 text-sm font-semibold transition hover:border-ink/40 hover:bg-brand-wash active:scale-[0.97] disabled:opacity-50"
          >
            <Download className="size-4" aria-hidden="true" />
            Exportar CSV
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="px-6 pb-8 pt-2 text-muted">Ningún estudiante coincide con el filtro. Prueba con otro nombre o quita el filtro.</p>
      ) : (
        <>
          {/* Escritorio y tablet */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead className="border-y border-line bg-paper text-muted">
                <tr>
                  <Th k="name">Estudiante</Th>
                  <Th k="progress">Módulos completados</Th>
                  <Th k="score">Nota media</Th>
                  <Th k="login">Última conexión</Th>
                  <th scope="col" className="px-4 py-3 text-left font-semibold">
                    Temas donde más falla
                  </th>
                  <th scope="col" className="w-10">
                    <span className="sr-only">Abrir</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((s) => (
                  <tr
                    key={s.student.id}
                    onClick={() => navigate(studentPath(s.student.id))}
                    className="cursor-pointer transition hover:bg-brand-wash"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={s.student.name} tone={s.student.avatarTone} />
                        <div className="min-w-0">
                          <Link
                            to={studentPath(s.student.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="font-semibold hover:text-brand-deep hover:underline"
                          >
                            {s.student.name}
                          </Link>
                          <div className="mt-1 flex flex-wrap gap-1.5 empty:hidden">
                            <Flags flags={s.flags} />
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-display text-lg font-extrabold">{s.modulesCompleted}</span>
                      <span className="text-muted"> de {MODULES.length}</span>
                      <span className="block text-xs text-muted">
                        {s.stats.completedLessons} de {s.stats.totalLessons} lecciones
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <ScorePill score={s.stats.avgScore} />
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {s.student.lastLoginAt ? formatRelative(s.student.lastLoginAt) : "Nunca"}
                    </td>
                    <td className="max-w-xs px-4 py-4">
                      <WeakChips s={s} />
                    </td>
                    <td className="pr-3 text-muted">
                      <ChevronRight className="size-5" aria-hidden="true" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Móvil */}
          <ul className="divide-y divide-line border-t border-line md:hidden">
            {rows.map((s) => (
              <li key={s.student.id}>
                <Link to={studentPath(s.student.id)} className="block p-5 transition hover:bg-brand-wash">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.student.name} tone={s.student.avatarTone} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{s.student.name}</p>
                      <p className="text-xs text-muted">
                        {s.student.lastLoginAt ? `Conexión ${formatRelative(s.student.lastLoginAt)}` : "Nunca se ha conectado"}
                      </p>
                    </div>
                    <ScorePill score={s.stats.avgScore} />
                  </div>
                  <p className="mt-3 text-sm">
                    <strong className="font-display text-lg font-extrabold">{s.modulesCompleted}</strong>
                    <span className="text-muted">
                      {" "}
                      de {MODULES.length} módulos · {s.stats.completedLessons}/{s.stats.totalLessons} lecciones
                    </span>
                  </p>
                  {s.flags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Flags flags={s.flags} />
                    </div>
                  )}
                  <div className="mt-3">
                    <p className="mb-1 text-xs text-muted">Temas donde más falla</p>
                    <WeakChips s={s} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
