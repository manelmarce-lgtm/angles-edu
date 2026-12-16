import type { Lang } from "../core";
import account from "./account";
import auth from "./auth";
import common from "./common";
import landing from "./landing";
import learn from "./learn";
import shell from "./shell";
import student from "./student";
import teacher from "./teacher";

const areas = [common, landing, learn, auth, shell, account, student, teacher];

export type MessageKey =
  | keyof typeof common.es
  | keyof typeof landing.es
  | keyof typeof learn.es
  | keyof typeof auth.es
  | keyof typeof shell.es
  | keyof typeof account.es
  | keyof typeof student.es
  | keyof typeof teacher.es;

function merge(lang: Lang): Record<string, string> {
  return Object.assign({}, ...areas.map((a) => a[lang]));
}

export const MESSAGES: Record<Lang, Record<string, string>> = { es: merge("es"), ca: merge("ca"), en: merge("en") };
