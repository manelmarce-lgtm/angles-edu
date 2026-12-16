import { useMemo, useState } from "react";
import { tx } from "@/content/i18n";
import { Link } from "react-router-dom";
import { ChevronRight, Search, X } from "lucide-react";
import { MODULES } from "@/content";
import { allBlocks, getLearnModule } from "@/content/learn";
import { MODULE_THEME } from "@/features/student/moduleTheme";
import { moduleTagline, moduleTitle, t } from "@/i18n";
import { GuestCallout } from "./GuestCallout";
import { useLearnBase } from "./learnBase";

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Entrada a la teoría: un buscador y un acceso a cada módulo. */
export function LearnIndex() {
  const base = useLearnBase();
  const [query, setQuery] = useState("");
  const q = fold(query.trim());

  const results = useMemo(() => {
    if (q.length < 2) return [];
    return allBlocks().filter(({ block }) =>
      fold([tx(block.title), tx(block.rule), block.pattern ?? "", ...block.examples.flatMap((e) => [e.en, e.es])].join(" ")).includes(q),
    );
  }, [q]);

  return (
    <div className="animate-rise">
      <h1 className="text-4xl font-extrabold sm:text-5xl">{t("learn.title")}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{t("learn.intro")}</p>

      <div role="search" className="relative mt-8 max-w-xl">
        <label htmlFor="learn-search" className="sr-only">
          {t("learn.search.label")}
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          id="learn-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("learn.search.placeholder")}
          autoComplete="off"
          className="min-h-13 w-full rounded-control border-2 border-line bg-surface pl-12 pr-12 text-base outline-none transition focus:border-ink focus:ring-4 focus:ring-ink/10"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={t("learn.search.clear")}
            className="absolute right-1.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {q.length >= 2 ? (
        <section className="mt-8" aria-live="polite">
          <h2 className="text-lg font-bold">{results.length > 0 ? t("learn.search.results", { n: results.length, q: query.trim() }) : t("learn.search.empty", { q: query.trim() })}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {results.map(({ moduleId, block }) => (
              <li key={`${moduleId}/${block.id}`}>
                <Link
                  to={`${base}/${moduleId}`}
                  state={{ block: block.id }}
                  className="flex h-full flex-col rounded-control border border-line bg-surface p-5 shadow-lift transition hover:-translate-y-0.5 hover:border-ink/30"
                >
                  <span className="text-sm text-muted">{moduleTitle(moduleId)}</span>
                  <span className="mt-1 font-display text-xl font-bold leading-snug">{tx(block.title)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label={t("learn.sections")}>
          {MODULES.map((m) => {
            const theme = MODULE_THEME[m.id];
            const Icon = theme.icon;
            const blocks = getLearnModule(m.id)?.blocks.length ?? 0;
            return (
              <li key={m.id}>
                <Link
                  to={`${base}/${m.id}`}
                  className="group flex h-full flex-col rounded-panel border border-line bg-surface p-6 shadow-lift transition hover:-translate-y-0.5 hover:border-ink/30"
                >
                  <span className={`grid size-14 place-items-center rounded-2xl ${theme.tile}`}>
                    <Icon className="size-7" aria-hidden="true" />
                  </span>
                  <h2 className="mt-5 text-2xl font-bold">{moduleTitle(m.id)}</h2>
                  <p className="mt-1.5 flex-1 text-muted">{moduleTagline(m.id)}</p>
                  <p className="mt-5 flex items-center justify-between text-sm font-semibold">
                    <span className="text-muted">{t("learn.module.blocks", { n: blocks })}</span>
                    <span className="inline-flex items-center gap-1 text-brand-deep">
                      {t("learn.module.open")}
                      <ChevronRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <GuestCallout className="mt-12" />
    </div>
  );
}
