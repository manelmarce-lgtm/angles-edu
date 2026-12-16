import { describe, expect, it } from "vitest";
import { MESSAGES } from "./messages";
import { getLang, setLang, t } from "./core";
import { clearAll, readJSON, writeJSON } from "@/data/storage";
import { MODULES } from "@/content";

describe("i18n", () => {
  it("todas las claves existen en es, ca y en, sin vacíos", () => {
    const es = Object.keys(MESSAGES.es);
    for (const lang of ["ca", "en"] as const) {
      const keys = Object.keys(MESSAGES[lang]);
      expect(keys.filter((k) => !es.includes(k))).toEqual([]);
      expect(es.filter((k) => !keys.includes(k))).toEqual([]);
      expect(Object.entries(MESSAGES[lang]).filter(([, v]) => !String(v).trim())).toEqual([]);
    }
  });

  it("cada idioma conserva las mismas variables {x} que el castellano", () => {
    const vars = (s: string) => [...s.matchAll(/\{(\w+)(?::[^}]*)?\}/g)].map((m) => m[1]);
    const uniq = (s: string) => [...new Set(vars(s))].sort();
    const bad: string[] = [];
    for (const [key, es] of Object.entries(MESSAGES.es)) {
      for (const lang of ["ca", "en"] as const) {
        const other = (MESSAGES[lang] as Record<string, string>)[key];
        if (JSON.stringify(uniq(es as string)) !== JSON.stringify(uniq(other))) bad.push(`${lang}:${key}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("por defecto es castellano, cambia, persiste y se puede restablecer", () => {
    clearAll();
    expect(getLang()).toBe("es");
    expect(t("app.name")).toBe("Inglés");
    setLang("ca");
    expect(readJSON("lang")).toBe("ca");
    expect(t("app.name")).toBe("Anglès");
    setLang("en");
    expect(t("app.name")).toBe("English");
    writeJSON("lang", "xx");
    expect(getLang()).toBe("es");
  });

  it("interpola y gestiona el plural", () => {
    setLang("es");
    expect(t("landing.mods.count", { n: 1 })).toBe("1 lección");
    expect(t("landing.mods.count", { n: 3 })).toBe("3 lecciones");
    setLang("en");
    expect(t("landing.mods.count", { n: 1 })).toBe("1 lesson");
    expect(t("landing.mods.title", { n: 11 })).toBe("A syllabus in 11 modules");
    setLang("es");
  });

  it("el idioma no toca los ejercicios", () => {
    setLang("es");
    const before = JSON.stringify(MODULES.map((m) => m.lessons.map((l) => l.exercises)));
    setLang("en");
    const after = JSON.stringify(MODULES.map((m) => m.lessons.map((l) => l.exercises)));
    expect(after).toBe(before);
    setLang("es");
  });
});
