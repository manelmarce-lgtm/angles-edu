/**
 * Almacenamiento clave/valor con espacio de nombres sobre localStorage.
 * Si el navegador lo bloquea (modo privado estricto, políticas del centro…)
 * se usa memoria: la app funciona, pero nada sobrevive a una recarga.
 */
const NAMESPACE = "angles:v1:";

const memory = new Map<string, string>();
let persistent: boolean | null = null;

function backing(): Storage | null {
  try {
    const ls = window.localStorage;
    const probe = `${NAMESPACE}probe`;
    ls.setItem(probe, "1");
    ls.removeItem(probe);
    persistent = true;
    return ls;
  } catch {
    persistent = false;
    return null;
  }
}

/** true si lo guardado sobrevive a una recarga de la página. */
export function isStoragePersistent(): boolean {
  if (persistent === null) backing();
  return persistent === true;
}

export function readJSON<T>(key: string): T | null {
  const full = NAMESPACE + key;
  const ls = backing();
  const raw = ls ? ls.getItem(full) : (memory.get(full) ?? null);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeJSON<T>(key: string, value: T): void {
  const full = NAMESPACE + key;
  const raw = JSON.stringify(value);
  const ls = backing();
  if (ls) {
    try {
      ls.setItem(full, raw);
      return;
    } catch {
      persistent = false;
    }
  }
  memory.set(full, raw);
}

export function removeKey(key: string): void {
  const full = NAMESPACE + key;
  const ls = backing();
  if (ls) {
    try {
      ls.removeItem(full);
    } catch {
      /* se ignora: se limpia también la copia en memoria */
    }
  }
  memory.delete(full);
}

/** Borra todo lo de esta app. Se usa en tests y en "restablecer datos". */
export function clearAll(): void {
  const ls = backing();
  if (ls) {
    const doomed: string[] = [];
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k && k.startsWith(NAMESPACE)) doomed.push(k);
    }
    doomed.forEach((k) => ls.removeItem(k));
  }
  memory.clear();
}
