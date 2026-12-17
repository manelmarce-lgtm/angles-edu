import { useEffect } from "react";
import { tx } from "@/content/i18n";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { MODULES } from "@/content";
import { getLearnModule } from "@/content/learn";
import { MODULE_THEME } from "@/features/student/moduleTheme";
import { moduleTagline, moduleTitle, t } from "@/i18n";
import { GuestCallout } from "./GuestCallout";
import { LearnBlockCard } from "./LearnBlockCard";
import { useLearnBase } from "./learnBase";

const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function LearnModulePage() {
  const { moduleId } = useParams();
  const base = useLearnBase();
  const location = useLocation();
  const target = (location.state as { block?: string } | null)?.block;
  const mod = MODULES.find((m) => m.id === moduleId);
  const learn = getLearnModule(moduleId);

  // Si se llega desde una búsqueda, se baja hasta el bloque encontrado.
  useEffect(() => {
    if (!target) return;
    const id = requestAnimationFrame(() => document.getElementById(`b-${target}`)?.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "start" }));
    return () => cancelAnimationFrame(id);
  }, [target, moduleId]);

  if (!mod || !learn) {
    return (
      <div className="py-10 text-center">
        <h1 className="text-3xl font-extrabold">{t("learn.notFound")}</h1>
        <Link to={base} className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-ink px-5 font-semibold text-on-brand">
          {t("learn.notFoundBack")}
        </Link>
      </div>
    );
  }

  const theme = MODULE_THEME[mod.id];
  const Icon = theme.icon;
  const i = MODULES.findIndex((m) => m.id === mod.id);
  const prev = MODULES[i - 1];
  const next = MODULES[i + 1];

  return (
    <div className="animate-rise">
      <Link to={base} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg text-sm font-semibold text-muted transition hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t("learn.crumb.all")}
      </Link>

      <header className="mt-4 flex items-start gap-5">
        <span className={`grid size-16 shrink-0 place-items-center rounded-2xl ${theme.tile}`}>
          <Icon className="size-8" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-4xl font-extrabold sm:text-5xl">{moduleTitle(mod.id)}</h1>
          <p className="mt-2 max-w-2xl text-lg text-muted">{moduleTagline(mod.id)}</p>
          <p className="mt-2 max-w-2xl">{tx(learn.intro)}</p>
        </div>
      </header>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label={t("learn.toc")} className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-sm font-semibold text-muted">{t("learn.toc")}</p>
          <ul className="mt-2 flex gap-2 overflow-x-auto pb-2 lg:block lg:space-y-1 lg:overflow-visible lg:pb-0">
            {learn.blocks.map((b) => (
              <li key={b.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => document.getElementById(`b-${b.id}`)?.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "start" })}
                  className="min-h-10 w-full whitespace-nowrap rounded-lg border border-line bg-surface px-3 text-left text-sm font-semibold transition hover:border-ink/40 lg:whitespace-normal lg:border-0 lg:bg-transparent lg:py-2 lg:hover:bg-ink/5"
                >
                  {tx(b.title)}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-5">
          {learn.blocks.map((b) => (
            <LearnBlockCard key={b.id} moduleId={mod.id} block={b} highlight={b.id === target} />
          ))}
        </div>
      </div>

      <GuestCallout className="mt-12" />

      <nav className="mt-10 grid gap-3 sm:grid-cols-2" aria-label={t("learn.sections")}>
        {prev ? (
          <Link to={`${base}/${prev.id}`} className="flex min-h-14 items-center gap-3 rounded-control border border-line bg-surface p-4 transition hover:border-ink/40">
            <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
            <span>
              <span className="block text-sm text-muted">{t("learn.prev")}</span>
              <span className="font-semibold">{moduleTitle(prev.id)}</span>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`${base}/${next.id}`} className="flex min-h-14 items-center justify-end gap-3 rounded-control border border-line bg-surface p-4 text-right transition hover:border-ink/40">
            <span>
              <span className="block text-sm text-muted">{t("learn.next")}</span>
              <span className="font-semibold">{moduleTitle(next.id)}</span>
            </span>
            <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
