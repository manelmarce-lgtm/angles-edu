import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

type Part = "s" | "v" | "o";

interface Example {
  active: Record<Part, string>;
  passive: Record<Part, string>;
  note: string;
}

/* Las frases son las de la versión original de la web (Passive Voice). */
const EXAMPLES: Example[] = [
  {
    active: { s: "Anna", v: "writes", o: "the report" },
    passive: { s: "by Anna", v: "is written", o: "The report" },
    note: "En presente, el verbo pasa a am / is / are + participio.",
  },
  {
    active: { s: "David", v: "designed", o: "the interface" },
    passive: { s: "by David", v: "was designed", o: "The interface" },
    note: "En pasado, el verbo pasa a was / were + participio.",
  },
  {
    active: { s: "Tom", v: "doesn't check", o: "the files" },
    passive: { s: "by Tom", v: "aren't checked", o: "The files" },
    note: "En negativa, el «not» se queda con «be», que concuerda con el nuevo sujeto.",
  },
];

const ORDER: Record<"active" | "passive", Part[]> = {
  active: ["s", "v", "o"],
  passive: ["o", "v", "s"],
};

const TILE: Record<Part, string> = {
  s: "bg-accent",
  v: "bg-white",
  o: "bg-object",
};

const LEGEND: { part: Part; label: string }[] = [
  { part: "s", label: "Quién hace la acción" },
  { part: "v", label: "La acción" },
  { part: "o", label: "Quién la recibe" },
];

const AUTO_MS = 3600;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/**
 * Frase interactiva: las palabras cambian de sitio al pasar de activa a pasiva.
 * Se anima sola hasta que la persona la toca. Técnica FLIP con la Web Animations API.
 */
export function SentenceFlip() {
  const [voice, setVoice] = useState<"active" | "passive">("active");
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(() => !prefersReducedMotion());

  const tiles = useRef<Record<Part, HTMLSpanElement | null>>({ s: null, v: null, o: null });
  const before = useRef<Record<Part, DOMRect> | null>(null);

  const measure = useCallback((): Record<Part, DOMRect> | null => {
    const { s, v, o } = tiles.current;
    return s && v && o ? { s: s.getBoundingClientRect(), v: v.getBoundingClientRect(), o: o.getBoundingClientRect() } : null;
  }, []);

  const change = useCallback(
    (nextVoice: "active" | "passive", nextIndex: number) => {
      before.current = measure();
      setVoice(nextVoice);
      setIndex(nextIndex);
    },
    [measure],
  );

  useLayoutEffect(() => {
    const first = before.current;
    before.current = null;
    if (!first || prefersReducedMotion()) return;
    for (const part of ["s", "v", "o"] as Part[]) {
      const el = tiles.current[part];
      if (!el) continue;
      const last = el.getBoundingClientRect();
      const dx = first[part].left - last.left;
      const dy = first[part].top - last.top;
      if (dx === 0 && dy === 0) continue;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }], {
        duration: 560,
        easing: "cubic-bezier(0.3, 1.25, 0.45, 1)",
      });
    }
  }, [voice, index]);

  useEffect(() => {
    if (!auto) return;
    const timer = window.setTimeout(() => {
      if (voice === "active") change("passive", index);
      else change("active", (index + 1) % EXAMPLES.length);
    }, AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [auto, voice, index, change]);

  const example = EXAMPLES[index];
  const words = example[voice];
  const sentence = ORDER[voice].map((p) => words[p]).join(" ");

  return (
    <div>
      <div className="flex flex-wrap gap-2.5 sm:gap-3" aria-hidden="true">
        {ORDER[voice].map((part) => (
          <span
            key={part}
            ref={(el) => {
              tiles.current[part] = el;
            }}
            className={`${TILE[part]} rounded-2xl px-4 py-2.5 font-display text-2xl font-bold text-[#141414] shadow-[0_10px_24px_-14px_rgb(0_0_0/0.6)] sm:px-5 sm:py-3 sm:text-4xl`}
          >
            {words[part]}
          </span>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {voice === "active" ? "Activa" : "Pasiva"}: {sentence}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div role="group" aria-label="Voz de la frase" className="inline-flex rounded-full bg-white/15 p-1">
          {(["active", "passive"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={voice === v}
              onClick={() => {
                setAuto(false);
                if (v !== voice) change(v, index);
              }}
              className={`min-h-10 rounded-full px-4 text-sm font-bold transition ${
                voice === v ? "bg-white text-[#141414]" : "text-white/85 hover:text-white"
              }`}
            >
              {v === "active" ? "Active" : "Passive"}
            </button>
          ))}
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/85">
          {LEGEND.map(({ part, label }) => (
            <li key={part} className="inline-flex items-center gap-1.5">
              <span className={`${TILE[part]} size-2.5 rounded-full`} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-4 hidden min-h-10 max-w-md text-sm text-white/85 sm:block">{example.note}</p>
    </div>
  );
}
