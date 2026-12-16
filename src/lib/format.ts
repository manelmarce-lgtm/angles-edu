import { getLocale, t } from "@/i18n";

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(getLocale(), { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}

/** "hace 3 horas", "ayer"… en el idioma de la interfaz. */
export function formatRelative(iso: string, now = Date.now()): string {
  const relative = new Intl.RelativeTimeFormat(getLocale(), { numeric: "auto" });
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 60) return t("time.now");
  if (abs < 3600) return relative.format(Math.round(seconds / 60), "minute");
  if (abs < 86_400) return relative.format(Math.round(seconds / 3600), "hour");
  return relative.format(Math.round(seconds / 86_400), "day");
}

export function firstName(fullName: string): string {
  return fullName.trim().split(" ")[0] ?? fullName;
}

export function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "")).toUpperCase();
}
