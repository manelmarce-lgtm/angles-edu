import { Check, X } from "lucide-react";
import { tx } from "@/content/i18n";
import { Button } from "@/components/Button";
import { t } from "@/i18n";

export type Tone = "idle" | "right" | "wrong";

export interface ExerciseProps<T> {
  exercise: T;
  /** Se llama una sola vez, al comprobar la respuesta. `given` es lo que respondió la persona. */
  onResolve: (correct: boolean, given: string) => void;
  onNext: () => void;
  isLast: boolean;
}

/** Enunciado; el hueco "____" se rellena con `fill`. */
export function PromptText({ text, fill, tone = "idle" }: { text: string; fill?: string | null; tone?: Tone }) {
  const [before, ...rest] = text.split("____");
  if (rest.length === 0) return <>{text}</>;
  const color =
    tone === "right"
      ? "border-ink bg-object-soft text-ink"
      : tone === "wrong"
        ? "border-danger bg-danger-soft text-danger"
        : "border-brand bg-brand-wash text-brand-deep";
  return (
    <>
      {before}
      <span
        key={fill ?? "empty"}
        className={`mx-1 inline-block min-w-24 rounded-lg border-b-4 px-2 text-center align-baseline font-bold transition-colors ${color} ${fill ? "animate-pop" : ""}`}
      >
        {fill || " "}
      </span>
      {rest.join("____")}
    </>
  );
}

interface FeedbackProps {
  correct: boolean;
  /** Respuesta correcta que se enseña al fallar. Sin valor, no se muestra (escritura libre). */
  answer?: string;
  explain: string;
  isLast: boolean;
  onNext: () => void;
}

export function Feedback({ correct, answer, explain, isLast, onNext }: FeedbackProps) {
  return (
    <div
      role="status"
      className={`animate-rise rounded-panel p-5 sm:p-6 ${correct ? "bg-accent-soft" : "bg-danger-soft"}`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-full animate-pop ${correct ? "bg-accent text-[#141414]" : "bg-danger text-on-danger"}`}
        >
          {correct ? <Check className="size-5" aria-hidden="true" /> : <X className="size-5" aria-hidden="true" />}
        </span>
        <div className="min-w-0">
          <p className={`font-display text-xl font-bold ${correct ? "text-ink" : "text-danger"}`}>
            {correct ? t("student.feedback.correct") : t("student.feedback.wrong")}
          </p>
          {!correct && answer && (
            <p className="mt-1 text-ink">
              {t("student.feedback.correctAnswer")} <strong className="font-bold">{answer}</strong>
            </p>
          )}
          <p className="mt-2 text-sm leading-relaxed text-ink/80">{tx(explain)}</p>
        </div>
      </div>
      <Button autoFocus type="button" block className="mt-5 sm:w-auto" variant={correct ? "brand" : "ink"} onClick={onNext}>
        {isLast ? t("student.feedback.results") : t("student.continue")}
      </Button>
    </div>
  );
}
