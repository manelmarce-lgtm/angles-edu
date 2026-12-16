import { useState, type FormEvent } from "react";
import { tx } from "@/content/i18n";
import { Button } from "@/components/Button";
import { t } from "@/i18n";
import { correctAnswerText, isCorrect } from "@/content/check";
import type { GapExercise as Gap } from "@/content/types";
import { Feedback, type ExerciseProps } from "./exerciseParts";

export function GapExercise({ exercise, onResolve, onNext, isLast }: ExerciseProps<Gap>) {
  const [value, setValue] = useState("");
  const [correct, setCorrect] = useState<boolean | null>(null);
  const resolved = correct !== null;

  function check(e?: FormEvent) {
    e?.preventDefault();
    if (!value.trim() || resolved) return;
    const ok = isCorrect(exercise, value);
    setCorrect(ok);
    onResolve(ok, value.trim());
  }

  const [before, ...rest] = tx(exercise.prompt).split("____");
  const inputTone = !resolved
    ? "border-brand bg-brand-wash focus:ring-4 focus:ring-brand/20"
    : correct
      ? "border-ink bg-object-soft text-ink"
      : "border-danger bg-danger-soft text-danger animate-shake";

  return (
    <form onSubmit={check}>
      <p className="font-display text-2xl font-bold leading-[2.7rem] sm:text-3xl sm:leading-[3.2rem]">
        {before}
        <input
          autoFocus
          type="text"
          value={value}
          readOnly={resolved}
          onChange={(e) => setValue(e.target.value)}
          aria-label={t("student.exercise.yourAnswer")}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className={`mx-1.5 inline-block w-44 rounded-lg border-b-4 px-3 py-0.5 text-center align-baseline font-display text-2xl font-bold outline-none transition-colors sm:w-56 sm:text-3xl ${inputTone}`}
        />
        {rest.join("____")}
      </p>
      {!resolved && <p className="mt-3 text-sm text-muted">{t("student.exercise.gapHint")}</p>}

      <div className="mt-6">
        {resolved ? (
          <Feedback
            correct={correct}
            answer={correctAnswerText(exercise)}
            explain={exercise.explain}
            isLast={isLast}
            onNext={onNext}
          />
        ) : (
          <Button type="submit" block className="sm:w-auto" disabled={!value.trim()}>
            {t("student.check")}
          </Button>
        )}
      </div>
    </form>
  );
}
