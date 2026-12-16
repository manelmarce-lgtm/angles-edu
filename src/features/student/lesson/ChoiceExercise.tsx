import { useEffect, useMemo, useState } from "react";
import { tx } from "@/content/i18n";
import { Check, X } from "lucide-react";
import { Button } from "@/components/Button";
import { t } from "@/i18n";
import { correctAnswerText, isCorrect } from "@/content/check";
import type { ChoiceExercise as Choice } from "@/content/types";
import { shuffle } from "@/lib/shuffle";
import { Feedback, PromptText, type ExerciseProps } from "./exerciseParts";

export function ChoiceExercise({ exercise, onResolve, onNext, isLast }: ExerciseProps<Choice>) {
  // Las opciones se barajan para que la correcta no esté siempre en el mismo sitio.
  const order = useMemo(() => shuffle(exercise.options.map((_, i) => i)), [exercise]);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const resolved = correct !== null;

  function check() {
    if (selected === null || resolved) return;
    const ok = isCorrect(exercise, selected);
    setCorrect(ok);
    onResolve(ok, exercise.options[selected]);
  }

  useEffect(() => {
    if (resolved) return;
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (target.closest("[data-check]")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= order.length) setSelected(order[n - 1]);
      else if (e.key === "Enter" && selected !== null) {
        e.preventDefault();
        check();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const hasBlank = tx(exercise.prompt).includes("____");
  const tone = !resolved ? "idle" : correct ? "right" : "wrong";

  return (
    <div>
      <p className="font-display text-2xl font-bold leading-snug sm:text-3xl">
        <PromptText
          text={tx(exercise.prompt)}
          fill={hasBlank && selected !== null ? exercise.options[selected] : null}
          tone={tone}
        />
      </p>

      <div role="radiogroup" aria-label={t("student.exercise.options")} className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {order.map((optionIndex, position) => {
          const isSelected = selected === optionIndex;
          const isAnswer = optionIndex === exercise.answer;
          let style = "border-line bg-surface hover:border-brand hover:bg-brand-wash";
          if (isSelected && !resolved) style = "border-brand bg-brand-wash";
          if (resolved && isAnswer) style = "border-ink bg-object-soft";
          else if (resolved && isSelected) style = "border-danger bg-danger-soft animate-shake";
          else if (resolved) style = "border-line bg-surface opacity-55";
          return (
            <button
              key={optionIndex}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={resolved}
              onClick={() => setSelected(optionIndex)}
              className={`flex min-h-14 items-center gap-3 rounded-control border-2 px-4 py-3 text-left font-semibold transition active:scale-[0.98] ${style}`}
            >
              <kbd
                aria-hidden="true"
                className="grid size-7 shrink-0 place-items-center rounded-lg bg-ink/5 font-sans text-xs font-bold text-muted"
              >
                {position + 1}
              </kbd>
              <span className="flex-1">{exercise.options[optionIndex]}</span>
              {resolved && isAnswer && <Check className="size-5 text-ink" aria-hidden="true" />}
              {resolved && isSelected && !isAnswer && <X className="size-5 text-danger" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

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
          <Button data-check type="button" block className="sm:w-auto" disabled={selected === null} onClick={check}>
            {t("student.check")}
          </Button>
        )}
      </div>
    </div>
  );
}
