import { Volume2 } from "lucide-react";

const supported = typeof window !== "undefined" && "speechSynthesis" in window;

export function speak(text: string): void {
  if (!supported) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB";
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  } catch {
    /* sin voz disponible: no se hace nada */
  }
}

/** Lee un texto en inglés en voz alta. Se oculta si el navegador no tiene síntesis de voz. */
export function SpeakButton({ text, label = "Escuchar" }: { text: string; label?: string }) {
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
