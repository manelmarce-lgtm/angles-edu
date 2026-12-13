import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemePreference } from "@/lib/theme";

/** Botón de un toque: alterna entre claro y oscuro. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolved, set } = useTheme();
  const toDark = resolved === "light";
  return (
    <button
      type="button"
      onClick={() => set(toDark ? "dark" : "light")}
      aria-label={toDark ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
      title={toDark ? "Modo oscuro" : "Modo claro"}
      className={`inline-grid size-10 place-items-center rounded-xl text-muted transition hover:bg-ink/5 hover:text-ink active:scale-90 ${className}`}
    >
      {toDark ? <Moon className="size-5" aria-hidden="true" /> : <Sun className="size-5" aria-hidden="true" />}
    </button>
  );
}

const OPTIONS: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Oscuro", icon: Moon },
  { value: "system", label: "Sistema", icon: Monitor },
];

/** Selector de tres opciones (claro, oscuro, según el dispositivo). */
export function ThemeSelect() {
  const { preference, set } = useTheme();
  return (
    <div role="radiogroup" aria-label="Apariencia" className="inline-flex rounded-xl border border-line bg-paper p-1">
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const active = preference === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => set(value)}
            className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition ${
              active ? "bg-ink text-on-brand" : "text-muted hover:text-ink"
            }`}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
