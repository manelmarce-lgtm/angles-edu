import { useSyncExternalStore } from "react";
import { readJSON, writeJSON } from "@/data/storage";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const KEY = "theme";
const listeners = new Set<() => void>();

export function getThemePreference(): ThemePreference {
  const stored = readJSON<ThemePreference>(KEY);
  return stored === "light" || stored === "dark" ? stored : "system";
}

export function resolveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref !== "system") return pref;
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(): ResolvedTheme {
  const resolved = resolveTheme(getThemePreference());
  document.documentElement.setAttribute("data-theme", resolved);
  return resolved;
}

export function setThemePreference(pref: ThemePreference): void {
  writeJSON(KEY, pref);
  applyTheme();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  const onMedia = () => {
    if (getThemePreference() === "system") {
      applyTheme();
      listener();
    }
  };
  media?.addEventListener?.("change", onMedia);
  return () => {
    listeners.delete(listener);
    media?.removeEventListener?.("change", onMedia);
  };
}

/** Preferencia elegida y tema que se está viendo de verdad. */
export function useTheme(): { preference: ThemePreference; resolved: ResolvedTheme; set: (p: ThemePreference) => void } {
  const preference = useSyncExternalStore(subscribe, getThemePreference, () => "system" as ThemePreference);
  return { preference, resolved: resolveTheme(preference), set: setThemePreference };
}
