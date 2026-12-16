import { useEffect, useState } from "react";
import { Pause, Play, SkipForward } from "lucide-react";
import { t, type MessageKey } from "@/i18n";

type Piece = string | { wrong: string; right: string };

interface Example {
  parts: Piece[];
  note: MessageKey;
}

/* Las frases son de inglés, así que no se traducen. Solo cambia la nota. */
const EXAMPLES: Example[] = [
  { parts: ["She ", { wrong: "don't", right: "doesn't" }, " like coffee."], note: "auth.fix.note1" },
  { parts: ["The report was ", { wrong: "wrote", right: "written" }, " by Anna."], note: "auth.fix.note2" },
  { parts: ["You must ", { wrong: "to finish", right: "finish" }, " it today."], note: "auth.fix.note3" },
];

const WRONG_MS = 1500;
const FIXED_MS = 3600;

const RED = "#ff8a7d";

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/**
 * Una frase con error que se corrige sola: tacha la palabra mal y marca la buena con subrayador.
 * Se pausa con el botón, y con "reducir movimiento" se queda quieta y ya corregida.
 */
export function CorrectionDemo({ className = "" }: { className?: string }) {
  const reduced = prefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [fixed, setFixed] = useState(reduced);
  const [auto, setAuto] = useState(!reduced);

  useEffect(() => {
    if (!auto) return;
    const timer = window.setTimeout(
      () => {
        if (!fixed) setFixed(true);
        else {
          setIndex((i) => (i + 1) % EXAMPLES.length);
          setFixed(false);
        }
      },
      fixed ? FIXED_MS : WRONG_MS,
    );
    return () => window.clearTimeout(timer);
  }, [auto, fixed, index]);

  const example = EXAMPLES[index];
  const plain = (pick: "wrong" | "right") => example.parts.map((p) => (typeof p === "string" ? p : p[pick])).join("");

  function next() {
    setAuto(false);
    setIndex((i) => (i + 1) % EXAMPLES.length);
    setFixed(true);
  }

  const control =
    "grid min-h-11 min-w-11 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white/10 active:scale-90";

  return (
    <div className={`on-brand rounded-panel bg-[#141414] p-5 text-white shadow-[0_30px_60px_-30px_rgb(0_0_0/0.65)] sm:p-7 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2.5 text-sm font-semibold text-white/85">
          <span className="relative grid size-2.5 place-items-center" aria-hidden="true">
            <span className={`absolute size-2.5 rounded-full bg-accent ${auto && !reduced ? "animate-ping opacity-60" : "opacity-0"}`} />
            <span className="size-2 rounded-full bg-accent" />
          </span>
          {t("auth.fix.label")}
        </p>
        <div className="flex items-center gap-2">
          <ul className="mr-1 flex gap-1.5" aria-hidden="true">
            {EXAMPLES.map((_, i) => (
              <li key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-6 bg-accent" : "w-1.5 bg-white/30"}`} />
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setAuto((a) => !a)}
            aria-label={auto ? t("auth.fix.pause") : t("auth.fix.play")}
            className={control}
          >
            {auto ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          </button>
          <button type="button" onClick={next} aria-label={t("auth.fix.next")} className={control}>
            <SkipForward className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <p lang="en" aria-hidden="true" className="mt-7 font-display text-[1.7rem] font-bold leading-[1.35] sm:mt-9 sm:text-[2.4rem]">
        {example.parts.map((p, i) =>
          typeof p === "string" ? (
            <span key={i}>{p}</span>
          ) : (
            <span key={i}>
              <span className="relative inline-block transition-opacity duration-300" style={{ color: RED, opacity: fixed ? 0.7 : 1 }}>
                {p.wrong}
                <span
                  className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full transition-[width] duration-500 ease-out"
                  style={{ background: RED, width: fixed ? "100%" : "0%" }}
                />
              </span>{" "}
              <span
                className="inline-block rounded-lg bg-accent px-2 text-[#141414] transition duration-300"
                style={{ opacity: fixed ? 1 : 0, transform: fixed ? "none" : "translateY(6px) scale(0.96)" }}
              >
                {p.right}
              </span>
            </span>
          ),
        )}
      </p>
      <p className="sr-only">
        {t("auth.fix.wrong")} {plain("wrong")} {t("auth.fix.right")} {plain("right")}. {t(example.note)}
      </p>

      <p className={`mt-6 min-h-12 max-w-[46ch] text-sm leading-relaxed text-white/85 transition-opacity duration-500 sm:text-base ${fixed ? "opacity-100" : "opacity-0"}`}>
        {t(example.note)}
      </p>
    </div>
  );
}
