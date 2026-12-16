import { useState, type FormEvent } from "react";
import { tx } from "@/content/i18n";
import { Check, X } from "lucide-react";
import { Button } from "@/components/Button";
import { t } from "@/i18n";
import { countWords, evaluateWriting, type WritingResult } from "@/content/check";
import type { WriteExercise as Write } from "@/content/types";
import { Feedback, type ExerciseProps } from "./exerciseParts";

/** Escritura libre: la persona escribe, se comprueban los requisitos y se enseña un modelo. */
export function WriteExercise({ exercise, onResolve, onNext, isLast }: ExerciseProps<Write>) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<WritingResult | null>(null);
  const words = countWords(text);
  const resolved = result !== null;

  function check(e?: FormEvent) {
    e?.preventDefault();
    if (!text.trim() || resolved) return;
    const r = evaluateWriting(exercise, text);
    setResult(r);
    onResolve(r.ok, text.trim());
  }

  return (
    <form onSubmit={check}>
      <p className="font-display text-2xl font-bold leading-snug sm:text-3xl">{tx(exercise.prompt)}</p>

      <label htmlFor={`write-${exercise.id}`} className="mt-5 block text-sm font-semibold">
        {t("student.write.label")}
      </label>
      <textarea
        id={`write-${exercise.id}`}
        autoFocus
        lang="en"
        rows={5}
        value={text}
        readOnly={resolved}
        onChange={(e) => setText(e.target.value)}
        autoCapitalize="sentences"
        spellCheck
        className={`mt-2 w-full resize-y rounded-control border-2 bg-surface p-4 text-lg leading-relaxed outline-none transition-colors focus:border-ink focus:ring-4 focus:ring-ink/10 ${
          !resolved ? "border-line" : result.ok ? "border-ink" : "border-danger"
        }`}
      />
      <p className="mt-1.5 text-sm text-muted" aria-live="off">
        {t("student.write.counter", { words, min: exercise.minWords })}
      </p>

      {!resolved && (
        <>
          <ul className="mt-4 space-y-1.5 text-sm text-muted">
            <li>• {t("student.write.minWords", { n: exercise.minWords })}</li>
            {exercise.criteria.map((c) => (
              <li key={c.label}>• {tx(c.label)}</li>
            ))}
          </ul>
          <Button type="submit" block className="mt-6 sm:w-auto" disabled={!text.trim()}>
            {t("student.check")}
          </Button>
        </>
      )}

      {resolved && (
        <div className="mt-5 space-y-4">
          <ul className="space-y-2 rounded-control bg-surface p-4 text-sm" aria-label={t("student.write.checklist")}>
            <Row ok={result.enoughWords} label={t("student.write.minWords", { n: exercise.minWords })} />
            {result.criteria.map((c) => (
              <Row key={c.label} ok={c.met} label={tx(c.label)} />
            ))}
          </ul>
          <div className="rounded-control border-l-4 border-accent bg-accent-soft p-4">
            <p className="text-sm font-semibold">{t("student.write.model")}</p>
            <p lang="en" className="mt-1.5 whitespace-pre-line text-lg leading-relaxed">
              {exercise.model}
            </p>
          </div>
          <Feedback correct={result.ok} explain={exercise.explain} isLast={isLast} onNext={onNext} />
        </div>
      )}
    </form>
  );
}

function Row({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className="flex items-start gap-2.5">
      <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${ok ? "bg-accent text-[#141414]" : "bg-danger text-on-danger"}`}>
        {ok ? <Check className="size-3.5" aria-hidden="true" /> : <X className="size-3.5" aria-hidden="true" />}
      </span>
      <span>
        <span className="sr-only">{ok ? t("student.write.met") : t("student.write.notMet")} </span>
        {label}
      </span>
    </li>
  );
}
