import { t } from "@/i18n";
import { Volume2 } from "lucide-react";

export const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
const supported = canSpeak;

export function speak(text: string, rate = 0.92): void {
  if (!supported) return;
  try {
    window.speechSynthesis.cancel();
    // Los textos largos se trocean por frases: algunos navegadores cortan una locución de más de ~15 s.
    const parts = text.match(/[^.!?]+[.!?]*/g)?.map((x) => x.trim()).filter(Boolean) ?? [text];
    for (const part of parts) {
      const utterance = new SpeechSynthesisUtterance(part);
      utterance.lang = "en-GB";
      utterance.rate = rate;
      window.speechSynthesis.speak(utterance);
    }
  } catch {
    /* sin voz disponible: no se hace nada */
  }
}

/** Lee un texto en inglés en voz alta. Se oculta si el navegador no tiene síntesis de voz. */
export function SpeakButton({ text, label = t("student.listen") }: { text: string; label?: string }) {
  if (!supported) return null;
  return (
    <button
      type="button"
      onClick={() => speak(text.replace(/\s*[→/]\s*/g, ". "))}
      aria-label={`${label}: ${text}`}
      className="inline-grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-deep transition hover:bg-brand hover:text-on-brand active:scale-90"
    >
      <Volume2 className="size-4" aria-hidden="true" />
    </button>
  );
}
