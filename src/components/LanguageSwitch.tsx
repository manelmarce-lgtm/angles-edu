import { LANGS, t, useLang } from "@/i18n";

/** Selector de idioma compacto: ES · CA · EN. Cambiar el idioma no afecta a los ejercicios. */
export function LanguageSwitch({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  const { lang, set } = useLang();
  const display = /(^|\s)(hidden|flex|inline-flex)(\s|$)/.test(className) ? "" : "inline-flex";
  const frame = onDark ? "border-white/25 bg-white/5" : "border-line bg-surface";
  return (
    <div role="group" aria-label={t("lang.label")} className={`${display} rounded-full border p-0.5 ${frame} ${className}`}>
      {LANGS.map((l) => {
        const active = l.id === lang;
        const idle = onDark ? "text-white/75 hover:text-white" : "text-muted hover:text-ink";
        return (
          <button
            key={l.id}
            type="button"
            lang={l.id}
            aria-pressed={active}
            aria-label={l.native}
            title={l.native}
            onClick={() => set(l.id)}
            className={`min-h-11 min-w-11 rounded-full px-2.5 text-xs font-bold tracking-wide transition active:scale-95 ${
              active ? "bg-accent text-on-accent" : idle
            }`}
          >
            {l.short}
          </button>
        );
      })}
    </div>
  );
}

/** Tres opciones grandes para la página de cuenta. */
export function LanguageSelect() {
  const { lang, set } = useLang();
  return (
    <div role="radiogroup" aria-label={t("lang.label")} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {LANGS.map((l) => {
        const active = l.id === lang;
        return (
          <button
            key={l.id}
            type="button"
            role="radio"
            lang={l.id}
            aria-checked={active}
            onClick={() => set(l.id)}
            className={`flex min-h-14 items-center justify-between gap-3 rounded-control border-2 px-4 text-left font-semibold transition active:scale-[0.98] ${
              active ? "border-ink bg-accent-soft" : "border-line bg-surface hover:border-ink/40"
            }`}
          >
            {l.native}
            <span className="text-xs font-bold text-muted">{l.short}</span>
          </button>
        );
      })}
    </div>
  );
}
