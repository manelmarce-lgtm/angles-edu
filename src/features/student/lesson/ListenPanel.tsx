import { t } from "@/i18n";
import { useState } from "react";
import { Headphones, Turtle, Volume2 } from "lucide-react";
import { canSpeak, speak } from "@/components/SpeakButton";

/**
 * Audio de un ejercicio de listening. El texto queda oculto hasta que la persona lo pide;
 * si el navegador no puede hablar, se muestra la transcripción para poder hacer el ejercicio igualmente.
 */
export function ListenPanel({ text }: { text: string }) {
  const [shown, setShown] = useState(!canSpeak);
  return (
    <section aria-label={t("student.audio.aria")} className="mb-6 rounded-panel border border-line bg-paper p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <Headphones className="size-5 text-muted" aria-hidden="true" />
        {canSpeak ? (
          <>
            <button
              type="button"
              onClick={() => speak(text)}
              className="inline-flex min-h-11 items-center gap-2 rounded-control bg-accent px-4 font-semibold text-on-accent transition hover:brightness-95 active:scale-95"
            >
              <Volume2 className="size-4" aria-hidden="true" />
              {t("student.listen")}
            </button>
            <button
              type="button"
              onClick={() => speak(text, 0.6)}
              className="inline-flex min-h-11 items-center gap-2 rounded-control border border-line bg-surface px-4 font-semibold transition hover:border-ink/40 active:scale-95"
            >
              <Turtle className="size-4" aria-hidden="true" />
              {t("student.audio.slower")}
            </button>
          </>
        ) : (
          <p className="text-sm text-muted">{t("student.audio.unsupported")}</p>
        )}
        {canSpeak && (
          <button
            type="button"
            aria-expanded={shown}
            onClick={() => setShown((v) => !v)}
            className="ml-auto min-h-11 rounded-control px-3 text-sm font-semibold text-muted underline-offset-4 transition hover:text-ink hover:underline"
          >
            {shown ? t("student.audio.hide") : t("student.audio.show")}
          </button>
        )}
      </div>
      {shown && <p className="mt-3 max-w-[65ch] rounded-control bg-surface p-3 text-base leading-relaxed">{text}</p>}
    </section>
  );
}
