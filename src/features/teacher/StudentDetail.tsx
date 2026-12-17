import { useMemo, useState } from "react";
import { tx } from "@/content/i18n";
import { Link, useParams } from "react-router-dom";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowLeft, ArrowRight, Check, Flame, Gauge, Layers, Printer, StickyNote, Target, UserX } from "lucide-react";
import { useAuth, useCurrentUser } from "@/app/AuthContext";
import { Button } from "@/components/Button";
import { useToast } from "@/components/Toast";
import { MAX_NOTE_LENGTH, getNote, saveNote } from "@/data/notesRepo";
import { PATHS } from "@/app/paths";
import { Avatar } from "@/components/Avatar";
import { ProgressBar } from "@/components/ProgressBar";
import { ScorePill } from "@/components/ScorePill";
import { MODULES, getLesson, lessonKey } from "@/content";
import { getAttempts, getRuns } from "@/data/progressRepo";
import { scoreOf, weakTopics } from "@/data/stats";
import { summarizeStudents, LOW_SCORE, type StudentFlag } from "@/data/teacherStats";
import { getStudent } from "@/data/userRepo";
import { formatDate, formatRelative } from "@/lib/format";
import { getLocale, moduleTitle, t, type MessageKey } from "@/i18n";
import { MODULE_THEME } from "@/features/student/moduleTheme";
import { ModuleMark, markShape } from "@/components/ModuleMark";
import { ChartTip } from "./ChartTip";

const FLAG_KEY: Record<StudentFlag, MessageKey> = {
  inactive: "teacher.detail.flag.inactive",
  low: "teacher.detail.flag.low",
  new: "teacher.detail.flag.new",
};

interface Point {
  label: string;
  score: number;
  moduleId: string;
  moduleName: string;
  lessonTitle: string;
}

export function StudentDetail() {
  const { studentId } = useParams();
  const { user } = useAuth();

  const data = useMemo(() => {
    if (!user || !studentId) return null;
    const student = getStudent(user, studentId);
    if (!student) return null;
    const runs = getRuns(user, student.id);
    const attempts = getAttempts(user, student.id);
    const shortDate = new Intl.DateTimeFormat(getLocale(), { day: "numeric", month: "short" });
    const summary = summarizeStudents([student], runs, attempts)[0];
    const ordered = [...runs].sort((a, b) => a.completedAt.localeCompare(b.completedAt));
    const points: Point[] = ordered.flatMap((r) => {
      const ref = getLesson(r.moduleId, r.lessonId);
      return ref
        ? [
            {
              label: shortDate.format(new Date(r.completedAt)),
              score: scoreOf(r),
              moduleId: r.moduleId,
              moduleName: moduleTitle(ref.module.id),
              lessonTitle: tx(ref.lesson.title),
            },
          ]
        : [];
    });
    return { student, runs: ordered, attempts, summary, points };
  }, [user, studentId]);

  if (!data) {
    return (
      <section className="mx-auto max-w-md py-12 text-center" aria-labelledby="sd-nf">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-soft text-brand-deep">
          <UserX className="size-8" aria-hidden="true" />
        </span>
        <h1 id="sd-nf" className="mt-6 text-3xl font-extrabold">
          {t("teacher.detail.notFoundTitle")}
        </h1>
        <p className="mt-3 text-muted">{t("teacher.detail.notFoundText")}</p>
        <Link
          to={PATHS.teacher}
          className="mt-8 inline-flex min-h-12 items-center rounded-control bg-brand px-6 font-semibold text-on-brand transition hover:bg-brand-deep"
        >
          {t("teacher.detail.backToPanel")}
        </Link>
      </section>
    );
  }

  const { student, runs, attempts, summary, points } = data;
  const { stats } = summary;
  const weak = weakTopics(attempts, 5);

  const kpis = [
    { icon: Gauge, label: t("teacher.detail.kpi.progress"), value: `${stats.percent}%`, note: t("teacher.detail.kpi.progressNote", { done: stats.completedLessons, total: stats.totalLessons }) },
    { icon: Layers, label: t("teacher.detail.kpi.modules"), value: `${summary.modulesCompleted}`, note: t("teacher.detail.kpi.modulesNote", { n: MODULES.length }) },
    { icon: Target, label: t("teacher.detail.kpi.score"), value: stats.avgScore === null ? "—" : `${stats.avgScore}`, note: t("teacher.detail.kpi.scoreNote") },
    { icon: Flame, label: t("teacher.detail.kpi.streak"), value: `${stats.streak}`, note: t("teacher.detail.kpi.streakNote", { n: stats.streak }) },
  ];

  return (
    <div className="animate-rise">
      <Link
        to={PATHS.teacher}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl text-sm font-semibold text-muted transition hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t("teacher.detail.back")}
      </Link>

      <header className="mt-3 flex flex-wrap items-center gap-4">
        <Avatar name={student.name} tone={student.avatarTone} className="size-16 text-xl" />
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{student.name}</h1>
          <p className="mt-1 text-muted">
            {t("teacher.detail.created", { email: student.email, date: formatDate(student.createdAt) })}
          </p>
          <p className="mt-0.5 text-sm text-muted">
            {t("teacher.detail.lastLogin", { when: student.lastLoginAt ? formatRelative(student.lastLoginAt) : t("teacher.detail.never") })}
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex min-h-11 items-center gap-2 rounded-control border border-line bg-surface px-4 text-sm font-semibold transition hover:border-ink/40 active:scale-[0.97] sm:ml-auto"
        >
          <Printer className="size-4" aria-hidden="true" />
          {t("teacher.detail.print")}
        </button>
      </header>

      {summary.flags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {summary.flags.map((f) => (
            <li key={f} className="rounded-full bg-accent px-3 py-1 text-sm font-semibold text-on-accent">
              {t(FLAG_KEY[f])}
            </li>
          ))}
        </ul>
      )}

      <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label={t("teacher.detail.summaryLabel")}>
        {kpis.map(({ icon: Icon, label, value, note }) => (
          <li key={label} className="rounded-panel border border-line bg-surface p-5 shadow-lift">
            <p className="flex items-center gap-2 text-sm font-semibold text-muted">
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </p>
            <p className="mt-3 font-display text-4xl font-extrabold">{value}</p>
            <p className="mt-1 text-sm text-muted">{note}</p>
          </li>
        ))}
      </ul>

      <TeacherNote studentId={student.id} />

      {/* Evolución */}
      <section aria-labelledby="evo-title" className="mt-8 rounded-panel border border-line bg-surface p-6 shadow-lift">
        <h2 id="evo-title" className="text-xl font-bold">
          {t("teacher.detail.evoTitle")}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {t("teacher.detail.evoNote", { score: LOW_SCORE })}
        </p>
        {points.length === 0 ? (
          <p className="mt-6 rounded-control bg-paper p-6 text-center text-muted">
            {t("teacher.detail.evoEmpty", { name: student.name })}
          </p>
        ) : (
          <>
            <div
              role="img"
              aria-label={t("teacher.detail.evoAria", { list: points.map((p) => `${p.lessonTitle} ${p.score}`).join(", ") })}
              className="mt-4 h-72"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={points} margin={{ top: 12, right: 16, bottom: 4, left: -16 }}>
                  <CartesianGrid vertical={false} stroke="var(--color-line)" />
                  <XAxis dataKey="label" tick={{ fill: "var(--color-muted)", fontSize: 12 }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={24} />
                  <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tick={{ fill: "var(--color-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <ReferenceLine y={LOW_SCORE} stroke="var(--color-danger)" strokeDasharray="5 5" strokeOpacity={0.5} />
                  <Tooltip
                    cursor={{ stroke: "var(--color-ink)", strokeOpacity: 0.2 }}
                    content={({ active, payload }) => {
                      const p = active && payload?.length ? (payload[0].payload as Point) : null;
                      return p ? (
                        <ChartTip title={p.lessonTitle}>
                          {t("teacher.detail.evoTip", { module: p.moduleName, score: p.score, label: p.label })}
                        </ChartTip>
                      ) : null;
                    }}
                  />
                  <Line
                    type="linear"
                    dataKey="score"
                    stroke="var(--color-ink)"
                    strokeWidth={2}
                    isAnimationActive
                    dot={({ cx, cy, payload, index }: { cx?: number; cy?: number; payload?: Point; index?: number }) =>
                      cx === undefined || cy === undefined || !payload ? (
                        <g key={index} />
                      ) : (
                        <g key={index}>{markShape(payload.moduleId, cx, cy, 7, { fill: "var(--color-ink)", stroke: "var(--color-surface)", strokeWidth: 2 })}</g>
                      )
                    }
                    activeDot={{ r: 8, stroke: "#fff", strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label={t("teacher.detail.shapesLabel")}>
              {MODULES.map((m) => (
                <li key={m.id} className="inline-flex items-center gap-2">
                  <ModuleMark moduleId={m.id} className="size-3.5" />
                  {moduleTitle(m.id)}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {/* Por módulo */}
      <section aria-labelledby="mods-title" className="mt-8">
        <h2 id="mods-title" className="text-2xl font-bold">
          {t("teacher.detail.modulesTitle")}
        </h2>
        <ul className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {MODULES.map((m) => {
            const theme = MODULE_THEME[m.id];
            const Icon = theme.icon;
            const s = stats.byModule[m.id];
            return (
              <li key={m.id} className="rounded-panel border border-line bg-surface p-6 shadow-lift">
                <div className="flex items-center gap-4">
                  <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${theme.tile}`}>
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="truncate font-display text-xl font-bold">{moduleTitle(m.id)}</h3>
                      <ScorePill score={s.avg} className="shrink-0 text-sm" />
                    </div>
                    <div className="mt-2">
                      <ProgressBar value={Math.round((s.done / s.total) * 100)} barClass={theme.bar} label={t("teacher.detail.moduleProgress", { name: student.name, module: moduleTitle(m.id) })} />
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      {t("teacher.detail.moduleLessons", { done: s.done, total: s.total })}
                    </p>
                  </div>
                </div>

                <ul className="mt-5 space-y-3">
                  {m.lessons.map((lesson) => {
                    const key = lessonKey(m.id, lesson.id);
                    const lessonRuns = runs.filter((r) => lessonKey(r.moduleId, r.lessonId) === key);
                    const lessonAttempts = attempts.filter((a) => lessonKey(a.moduleId, a.lessonId) === key);
                    const errors = lessonAttempts.filter((a) => !a.correct).length;
                    return (
                      <li key={lesson.id} className="border-t border-line pt-3">
                        <div className="flex items-start justify-between gap-3">
                          <p className="min-w-0 font-semibold leading-snug">{tx(lesson.title)}</p>
                          {lessonRuns.length > 0 ? (
                            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-on-accent">
                              <Check className="size-4" aria-hidden="true" />
                              <span className="sr-only">{t("teacher.detail.completed")}</span>
                            </span>
                          ) : (
                            <span className="shrink-0 text-sm text-muted">{t("teacher.detail.notDone")}</span>
                          )}
                        </div>
                        {lessonRuns.length > 0 && (
                          <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm text-muted">
                            <span className="sr-only">{t("teacher.detail.runScores")}</span>
                            {lessonRuns.map((r, i) => (
                              <span key={r.id} className="inline-flex items-center gap-1.5">
                                {i > 0 && <ArrowRight className="size-3.5" aria-hidden="true" />}
                                <ScorePill score={scoreOf(r)} className="px-2.5 py-0.5 text-sm" />
                              </span>
                            ))}
                            <span className="ml-1">
                              {t("teacher.detail.runErrors", { errors, total: lessonAttempts.length })}
                            </span>
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Puntos débiles */}
      <section aria-labelledby="weak-title" className="mt-8 rounded-panel border border-line bg-surface p-6 shadow-lift">
        <h2 id="weak-title" className="text-xl font-bold">
          {t("teacher.detail.weakTitle")}
        </h2>
        {weak.length === 0 ? (
          <p className="mt-3 text-muted">{t("teacher.detail.weakEmpty")}</p>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-x-10 gap-y-4 md:grid-cols-2">
            {weak.map((w) => {
              const ref = getLesson(w.moduleId, w.lessonId);
              if (!ref) return null;
              return (
                <li key={`${w.moduleId}/${w.lessonId}`}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{tx(ref.lesson.title)}</span>
                      <span className="text-sm text-muted">{moduleTitle(ref.module.id)}</span>
                    </span>
                    <span className="shrink-0 text-sm">
                      <strong className="font-display text-lg font-extrabold">{w.errorRate}%</strong>{" "}
                      <span className="text-muted">
                        ({w.errors}/{w.total})
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
                    <div className="h-full rounded-full bg-ink" style={{ width: `${w.errorRate}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

/** Nota privada del profesor sobre el estudiante. Solo la ve y la edita el profesor. */
function TeacherNote({ studentId }: { studentId: string }) {
  const user = useCurrentUser();
  const toast = useToast();
  const saved = useMemo(() => getNote(user, studentId), [user, studentId]);
  const [text, setText] = useState(saved?.text ?? "");
  const [savedAt, setSavedAt] = useState(saved?.updatedAt ?? null);
  const [baseline, setBaseline] = useState(saved?.text ?? "");
  const dirty = text.trim() !== baseline;

  function save() {
    const note = saveNote(user, studentId, text);
    setSavedAt(note?.updatedAt ?? null);
    setBaseline(note?.text ?? "");
    setText(note?.text ?? "");
    toast(note ? t("teacher.note.toastSaved") : t("teacher.note.toastDeleted"));
  }

  return (
    <section aria-labelledby="note-title" className="print-break mt-8 rounded-panel border border-line bg-surface p-6 shadow-lift">
      <h2 id="note-title" className="flex items-center gap-2 text-xl font-bold">
        <StickyNote className="size-5" aria-hidden="true" />
        {t("teacher.note.title")}
      </h2>
      <p className="no-print mt-1 text-sm text-muted">{t("teacher.note.hint")}</p>
      <label htmlFor="note-text" className="sr-only">
        {t("teacher.note.label")}
      </label>
      <textarea
        id="note-text"
        value={text}
        maxLength={MAX_NOTE_LENGTH}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            save();
          }
        }}
        rows={4}
        placeholder={t("teacher.note.placeholder")}
        className="mt-4 w-full resize-y rounded-control border border-line bg-paper p-4 text-base placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
      />
      <div className="no-print mt-3 flex flex-wrap items-center gap-3">
        <Button type="button" onClick={save} disabled={!dirty}>
          {t("teacher.note.save")}
        </Button>
        <span className="text-sm text-muted">
          {t("teacher.note.counter", { savedState: savedAt ? t("teacher.note.savedAt", { when: formatRelative(savedAt) }) : t("teacher.note.none"), len: text.length, max: MAX_NOTE_LENGTH })}
        </span>
      </div>
    </section>
  );
}
