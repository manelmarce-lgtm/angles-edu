import { getLang } from "@/i18n/core";
import ca from "./ca";
import en from "./en";
import es from "./es";

const DICT = { es, ca, en } as const;

/**
 * Traduce la parte explicativa del contenido (resúmenes, teoría, consejos, feedback…) al idioma
 * de la interfaz. La clave es el texto original; si no hay traducción, se devuelve tal cual.
 * Los ejercicios, ejemplos en inglés, respuestas y los listenings no pasan por aquí.
 */
export function tx(text: string): string {
  return DICT[getLang()][text] ?? text;
}

export const CONTENT_DICTIONARIES = DICT;
