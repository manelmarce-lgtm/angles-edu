import { useMemo, useState } from "react";
import { tx } from "@/content/i18n";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/Button";
import { t } from "@/i18n";
import { correctAnswerText, isCorrect } from "@/content/check";
import type { OrderExercise as Order } from "@/content/types";
import { shuffleDifferent } from "@/lib/shuffle";
import { Feedback, type ExerciseProps } from "./exerciseParts";

export function OrderExercise({ exercise, onResolve, onNext, isLast }: ExerciseProps<Order>) {
  const tiles = useMemo(() => shuffleDifferent(exercise.words.map((text, id) => ({ id, text }))), [exercise]);
  const [picked, setPicked] = useState<number[]>([]);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const resolved = correct !== null;

  const textOf = (id: number) => exercise.words[id];
  const bank = tiles.filter((t) => !picked.includes(t.id));

  function check() {
    if (picked.length !== exercise.words.length || resolved) return;
    const response = picked.map(textOf);
    const ok = isCorrect(exercise, response);
    setCorrect(ok);
    onResolve(ok, response.join(" "));
  }

  const lineTone = !resolved
    ? "border-ink/25 bg-surface"
    : correct
      ? "border-ink bg-object-soft"
      : "border-danger bg-danger-soft animate-shake";
  const tileTone = !resolved
    ? "border-brand bg-brand-wash text-ink hover:bg-brand-soft"
    : correct
      ? "border-ink bg-white text-ink"
      : "border-danger bg-white text-danger";

  return (
    <div>
      <p className="font-display text-2xl font-bold leading-snug sm:text-3xl">{tx(exercise.prompt)}</p>
      {exercise.context && (
        <p className="mt-4 rounded-control border-l-4 border-brand bg-brand-wash px-4 py-3 text-lg font-semibold">
          {exercise.context}
        </p>
      )}

      <div
        aria-label={t("student.exercise.yourSentence")}
        className={`mt-6 flex min-h-[4.5rem] flex-wrap items-center gap-2 rounded-control border-2 border-dashed p-3 transition-colors ${lineTone}`}
      >
        {picked.length === 0 && <span className="px-1 text-muted">{t("student.exercise.orderHint")}</span>}
        {picked.map((id) => (
          <button
            key={id}
            type="button"
            disabled={resolved}
            onClick={() => setPicked((p) => p.filter((x) => x !== id))}
            aria-label={t("student.exercise.removeWord", { word: textOf(id) })}
            className={`animate-pop rounded-xl border-2 px-3.5 py-2 text-lg font-semibold transition active:scale-95 ${tileTone}`}
          >
            {textOf(id)}
          </button>
        ))}
      </div>

      <div className="mt-4 flex min-h-14 flex-wrap gap-2" aria-label={t("student.exercise.availableWords")}>
        {bank.map((t) => (
          <button
            key={t.id}
            type="button"
            disabled={resolved}
            onClick={() => setPicked((p) => [...p, t.id])}
            className="rounded-xl border-2 border-line bg-surface px-3.5 py-2 text-lg font-semibold shadow-[0_2px_0_var(--color-line)] transition hover:border-brand active:translate-y-0.5 active:shadow-none"
          >
            {t.text}
          </button>
        ))}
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
          <div className="flex flex-wrap gap-3">
            <Button type="button" className="w-full sm:w-auto" disabled={picked.length !== exercise.words.length} onClick={check}>
              {t("student.check")}
            </Button>
            {picked.length > 0 && (
              <Button type="button" variant="ghost" onClick={() => setPicked([])}>
                <RotateCcw className="size-4" aria-hidden="true" />
                {t("student.exercise.restart")}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
