import { useState } from "react";
import { tx } from "@/content/i18n";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Lightbulb, RotateCcw } from "lucide-react";
import { useAuth } from "@/app/AuthContext";
import { PATHS } from "@/app/paths";
import { Button } from "@/components/Button";
import { useToast } from "@/components/Toast";
import { Confetti } from "@/components/Confetti";
import { ProgressRing } from "@/components/ProgressRing";
import { RichText } from "@/components/RichText";
import { SpeakButton } from "@/components/SpeakButton";
import { correctAnswerText } from "@/content/check";
import { ALL_LESSONS, getLesson, lessonKey, nextLessonAfter, type LessonRef } from "@/content";
import type { Exercise } from "@/content/types";
import { getRuns, saveAttempt, saveRun } from "@/data/progressRepo";
import { scoreOf } from "@/data/stats";
import type { PublicUser } from "@/data/types";
import { moduleTitle, t } from "@/i18n";
import { ContentNotFound } from "../ContentNotFound";
import { achievementsFor, announceNewAchievements } from "../achievementToasts";
import { MODULE_THEME } from "../moduleTheme";
import { ExerciseView } from "./ExerciseView";
import { PromptText } from "./exerciseParts";

interface Answer {
  exercise: Exercise;
  correct: boolean;
  given: string;
}

export function LessonPlayer() {
  const { moduleId, lessonId } = useParams();
  const { user } = useAuth();
  const [round, setRound] = useState(0);
  const ref = getLesson(moduleId, lessonId);
  if (!ref || !user) return <ContentNotFound />;
  // Cambiar `round` reinicia la lección desde la teoría.
  return <Player key={`${ref.module.id}/${ref.lesson.id}/${round}`} user={user} lessonRef={ref} onRetry={() => setRound((r) => r + 1)} />;
}

function Player({ user, lessonRef, onRetry }: { user: PublicUser; lessonRef: LessonRef; onRetry: () => void }) {
  const { module, lesson } = lessonRef;
  const theme = MODULE_THEME[module.id];
  const [phase, setPhase] = useState<"theory" | "exercises" | "results">("theory");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [previous, setPrevious] = useState<number | null>(null);
  const [following, setFollowing] = useState<LessonRef | null>(null);
  const total = lesson.exercises.length;
  const toast = useToast();

  function resolve(exercise: Exercise, correct: boolean, given: string) {
    saveAttempt(user, { moduleId: module.id, lessonId: lesson.id, exerciseId: exercise.id, correct });
    setAnswers((a) => [...a, { exercise, correct, given }]);
  }

  function next() {
    if (index < total - 1) {
      setIndex(index + 1);
      return;
    }
    const previousRun = getRuns(user, user.id)
      .filter((r) => lessonKey(r.moduleId, r.lessonId) === lessonKey(module.id, lesson.id))
      .at(-1);
    setPrevious(previousRun ? scoreOf(previousRun) : null);
    const achievementsBefore = achievementsFor(user);
    saveRun(user, {
      moduleId: module.id,
      lessonId: lesson.id,
      correct: answers.filter((a) => a.correct).length,
      total,
    });
    // Siguiente lección sin hacer, empezando por la que viene justo después de esta.
    const done = new Set(getRuns(user, user.id).map((r) => lessonKey(r.moduleId, r.lessonId)));
    const here = ALL_LESSONS.findIndex((r) => r.module.id === module.id && r.lesson.id === lesson.id);
    const pending = [...ALL_LESSONS.slice(here + 1), ...ALL_LESSONS.slice(0, here)].find(
      (r) => !done.has(lessonKey(r.module.id, r.lesson.id)),
    );
    announceNewAchievements(user, achievementsBefore, toast);
    setFollowing(pending ?? nextLessonAfter(module.id, lesson.id));
    setPhase("results");
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-4">
        <Link
          to={`${PATHS.student}/modulos/${module.id}`}
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-muted transition hover:bg-ink/5 hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t("student.exit")}
        </Link>
        {phase !== "theory" && (
          <ol className="flex flex-1 gap-1.5" aria-label={t("student.exerciseOf", { n: Math.min(index + 1, total), total })}>
            {lesson.exercises.map((e, i) => {
              const done = answers[i];
              const tone = done ? (done.correct ? "bg-accent ring-1 ring-ink/20" : "bg-danger") : phase === "exercises" && i === index ? "bg-brand" : "bg-ink/10";
              return <li key={e.id} className={`h-2.5 flex-1 rounded-full transition-colors duration-300 ${tone}`} />;
            })}
          </ol>
        )}
      </div>

      {phase === "theory" && <Theory lessonRef={lessonRef} onStart={() => setPhase("exercises")} themeSoft={theme.soft} />}

      {phase === "exercises" && (
        <section aria-live="polite" className="animate-rise rounded-panel border border-line bg-surface p-5 shadow-lift sm:p-8">
          <h1 className="sr-only">{tx(lesson.title)}</h1>
          <p className="mb-5 text-sm font-semibold text-muted">{t("student.exerciseOf", { n: index + 1, total })}</p>
          <ExerciseView
            key={lesson.exercises[index].id}
            exercise={lesson.exercises[index]}
            isLast={index === total - 1}
            onResolve={(correct, given) => resolve(lesson.exercises[index], correct, given)}
            onNext={next}
          />
        </section>
      )}

      {phase === "results" && <Results lessonRef={lessonRef} answers={answers} previous={previous} following={following} onRetry={onRetry} />}
    </div>
  );
}

function Theory({ lessonRef, onStart, themeSoft }: { lessonRef: LessonRef; onStart: () => void; themeSoft: string }) {
  const { module, lesson } = lessonRef;
  const { theory } = lesson;
  return (
    <article className="animate-rise">
      <p className="text-sm font-semibold text-muted">{moduleTitle(module.id)}</p>
      <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{tx(lesson.title)}</h1>
      <p className="mt-2 text-muted">{t("student.lessonMeta", { minutes: lesson.minutes, n: lesson.exercises.length })}</p>

      {theory.passage && (
        <section className="mt-6 rounded-panel border border-line bg-surface p-5 shadow-lift sm:p-7" aria-label={t("student.lesson.passageAria")}>
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-2xl font-bold">{theory.passage.title}</h2>
            <SpeakButton text={theory.passage.paragraphs.join(" ")} label={t("student.lesson.listenPassage")} />
          </div>
          <div className="mt-3 max-w-[65ch] space-y-3 text-lg leading-relaxed">
            {theory.passage.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>
      )}

      <div className="mt-6 max-w-[68ch] space-y-3 text-[1.05rem] leading-relaxed text-ink/90">
        {theory.paragraphs.map((p) => (
          <p key={p}>
            <RichText text={tx(p)} />
          </p>
        ))}
      </div>

      {theory.examples.length > 0 && (
        <ul className="mt-6 space-y-3" aria-label={t("student.lesson.examplesAria")}>
          {theory.examples.map((ex) => (
            <li key={ex.en} className={`flex items-center gap-3 rounded-control p-4 ${themeSoft}`}>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold leading-snug">{ex.en}</p>
                {ex.es && <p className="mt-0.5 text-sm text-muted">{ex.es}</p>}
              </div>
              <SpeakButton text={ex.en} />
            </li>
          ))}
        </ul>
      )}

      {theory.tip && (
        <p className="mt-6 flex max-w-[68ch] gap-3 rounded-control bg-accent-soft p-4 text-sm leading-relaxed text-ink">
          <Lightbulb className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-bold">{t("student.lesson.tip")}</strong>
            {tx(theory.tip)}
          </span>
        </p>
      )}

      <Button type="button" className="mt-8 w-full sm:w-auto" onClick={onStart}>
        {t("student.lesson.startExercises")}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Button>
    </article>
  );
}

function verdict(score: number): { title: string; text: string; stroke: string } {
  if (score >= 80) return { title: t("student.lesson.verdict.high.title"), text: t("student.lesson.verdict.high.text"), stroke: "stroke-object" };
  if (score >= 50) return { title: t("student.lesson.verdict.mid.title"), text: t("student.lesson.verdict.mid.text"), stroke: "stroke-subject" };
  return { title: t("student.lesson.verdict.low.title"), text: t("student.lesson.verdict.low.text"), stroke: "stroke-verb" };
}

function Results({
  lessonRef,
  answers,
  previous,
  following,
  onRetry,
}: {
  lessonRef: LessonRef;
  answers: Answer[];
  previous: number | null;
  following: LessonRef | null;
  onRetry: () => void;
}) {
  const navigate = useNavigate();
  const { module } = lessonRef;
  const correct = answers.filter((a) => a.correct).length;
  const score = scoreOf({ correct, total: answers.length });
  const v = verdict(score);
  const mistakes = answers.filter((a) => !a.correct);

  return (
    <section className="animate-rise" aria-labelledby="results-title">
      <div className="relative rounded-panel border border-line bg-surface p-6 text-center shadow-lift sm:p-10">
        {score >= 80 && <Confetti />}
        <ProgressRing value={score} size={168} stroke={16} colorClass={v.stroke}>
          <span>
            <span className="block font-display text-5xl font-extrabold">{score}</span>
            <span className="text-sm text-muted">{t("student.lesson.outOf")}</span>
          </span>
        </ProgressRing>
        <h1 id="results-title" className="mt-6 text-3xl font-extrabold sm:text-4xl">
          {v.title}
        </h1>
        <p className="mt-2 text-muted">
          {t("student.lesson.correctCount", { correct, total: answers.length })} {v.text}
        </p>
        {previous !== null && (
          <p className="mt-1 text-sm text-muted">
            {t("student.lesson.previous", { previous })}
          </p>
        )}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {following ? (
            <Button type="button" onClick={() => navigate(`${PATHS.student}/modulos/${following.module.id}/${following.lesson.id}`)}>
              {t("student.lesson.nextLesson", { title: tx(following.lesson.title) })}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button type="button" onClick={() => navigate(PATHS.student)}>
              {t("student.lesson.home")}
            </Button>
          )}
          <Button type="button" variant="outline" onClick={onRetry}>
            <RotateCcw className="size-4" aria-hidden="true" />
            {t("student.lesson.retry")}
          </Button>
        </div>
        <p className="mt-5 text-sm">
          <Link to={`${PATHS.student}/modulos/${module.id}`} className="font-semibold text-brand-deep underline underline-offset-4">
            {t("student.lesson.backToModule")}
          </Link>
        </p>
      </div>

      {mistakes.length > 0 && (
        <div className="mt-8">
          <h2 className="text-2xl font-bold">{t("student.lesson.toReview")}</h2>
          <ul className="mt-4 space-y-3">
            {mistakes.map(({ exercise, given }) => (
              <li key={exercise.id} className="rounded-control border border-line bg-surface p-5">
                <p className="font-display text-lg font-bold leading-snug">
                  <PromptText text={tx(exercise.prompt)} fill={exercise.type === "order" ? null : correctAnswerText(exercise)} tone="right" />
                </p>
                {exercise.type === "order" && exercise.context && <p className="mt-1 text-muted">{exercise.context}</p>}
                <p className="mt-2 text-sm">
                  <span className="text-danger">{t("student.lesson.yourAnswer", { given })}</span>
                </p>
                <p className="text-sm">
                  <span className="text-ink">{t("student.lesson.correctAnswer", { answer: correctAnswerText(exercise) })}</span>
                </p>
                <p className="mt-2 text-sm text-ink/75">{exercise.explain}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
