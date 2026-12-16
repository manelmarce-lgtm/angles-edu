import { useSyncExternalStore } from "react";
import { readJSON, writeJSON } from "@/data/storage";
import { MESSAGES, type MessageKey } from "./messages";

export type Lang = "es" | "ca" | "en";

export const LANGS: { id: Lang; short: string; native: string; locale: string }[] = [
  { id: "es", short: "ES", native: "Castellano", locale: "es-ES" },
  { id: "ca", short: "CA", native: "Català", locale: "ca-ES" },
  { id: "en", short: "EN", native: "English", locale: "en-GB" },
];

const KEY = "lang";
const listeners = new Set<() => void>();

function isLang(v: unknown): v is Lang {
  return v === "es" || v === "ca" || v === "en";
}

/** Idioma elegido. Por defecto castellano; solo cambia si la persona lo elige. */
export function getLang(): Lang {
  const stored = readJSON<string>(KEY);
  return isLang(stored) ? stored : "es";
}

export function getLocale(): string {
  return LANGS.find((l) => l.id === getLang())!.locale;
}

export function applyLang(): Lang {
  const lang = getLang();
  if (typeof document !== "undefined") document.documentElement.setAttribute("lang", lang);
  return lang;
}

export function setLang(lang: Lang): void {
  writeJSON(KEY, lang);
  applyLang();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Idioma actual; la pantalla se vuelve a pintar entera cuando cambia. */
export function useLang(): { lang: Lang; set: (l: Lang) => void } {
  const lang = useSyncExternalStore(subscribe, getLang, () => "es" as Lang);
  return { lang, set: setLang };
}

export type Vars = Record<string, string | number>;

/**
 * Traduce una clave al idioma actual.
 * - `{nombre}` se sustituye por `vars.nombre`.
 * - `{n:singular|plural}` elige según `vars.n` (1 = singular).
 * Si falta la traducción se usa el castellano.
 */
export function t(key: MessageKey, vars?: Vars): string {
  const lang = getLang();
  const raw = MESSAGES[lang][key] ?? MESSAGES.es[key] ?? key;
  if (!vars) return raw;
  return raw
    .replace(/\{(\w+):([^|}]*)\|([^}]*)\}/g, (_, name: string, one: string, other: string) => (Number(vars[name]) === 1 ? one : other))
    .replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}
