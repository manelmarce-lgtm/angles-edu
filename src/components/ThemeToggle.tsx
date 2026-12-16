import { Monitor, Moon, Sun } from "lucide-react";
import { t, type MessageKey } from "@/i18n";
import { useTheme, type ThemePreference } from "@/lib/theme";

/** Botón de un toque: alterna entre claro y oscuro. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolved, set } = useTheme();
  const toDark = resolved === "light";
  const display = /(^|\s)hidden(\s|$)/.test(className) ? "" : "inline-grid";
  return (
    <button
      type="button"
      onClick={() => set(toDark ? "dark" : "light")}
      aria-label={toDark ? t("shell.theme.toDark") : t("shell.theme.toLight")}
      title={toDark ? t("shell.theme.dark") : t("shell.theme.light")}
      className={`${display} size-10 place-items-center rounded-xl text-muted transition hover:bg-ink/5 hover:text-ink active:scale-90 ${className}`}
    >
      {toDark ? <Moon className="size-5" aria-hidden="true" /> : <Sun className="size-5" aria-hidden="true" />}
    </button>
  );
}

const OPTIONS: { value: ThemePreference; label: MessageKey; icon: typeof Sun }[] = [
  { value: "light", label: "shell.theme.optLight", icon: Sun },
  { value: "dark", label: "shell.theme.optDark", icon: Moon },
  { value: "system", label: "shell.theme.optSystem", icon: Monitor },
];

/** Selector de tres opciones (claro, oscuro, según el dispositivo). */
export function ThemeSelect() {
  const { preference, set } = useTheme();
  return (
    <div role="radiogroup" aria-label={t("shell.theme.groupLabel")} className="inline-flex rounded-xl border border-line bg-paper p-1">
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
            {t(label)}
          </button>
        );
      })}
    </div>
  );
}
