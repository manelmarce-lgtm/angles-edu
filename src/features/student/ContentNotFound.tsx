import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";
import { PATHS } from "@/app/paths";
import { t } from "@/i18n";

export function ContentNotFound() {
  return (
    <section className="mx-auto max-w-md py-12 text-center" aria-labelledby="cnf-title">
      <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-soft text-brand-deep">
        <SearchX className="size-8" aria-hidden="true" />
      </span>
      <h1 id="cnf-title" className="mt-6 text-3xl font-extrabold">
        {t("student.notFound.title")}
      </h1>
      <p className="mt-3 text-muted">{t("student.notFound.text")}</p>
      <Link
        to={`${PATHS.student}/modulos`}
        className="mt-8 inline-flex min-h-12 items-center rounded-control bg-brand px-6 font-semibold text-on-brand transition hover:bg-brand-deep"
      >
        {t("student.notFound.cta")}
      </Link>
    </section>
  );
}
