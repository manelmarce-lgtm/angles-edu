import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PublicFooter, PublicHeader } from "@/app/layouts/PublicChrome";
import { BookText } from "lucide-react";
import { ArrowRight, BarChart3, Check, BookOpenCheck, Download, Flame, Keyboard, Languages, Moon, RefreshCw, StickyNote, Trophy, Volume2 } from "lucide-react";
import { useAuth } from "@/app/AuthContext";
import { PATHS, homeFor } from "@/app/paths";
import { ALL_LESSONS, MODULES } from "@/content";
import { CorrectionDemo } from "@/features/auth/CorrectionDemo";
import { SentenceFlip } from "@/features/auth/SentenceFlip";
import { ChoiceExercise } from "@/features/student/lesson/ChoiceExercise";
import { MODULE_THEME } from "@/features/student/moduleTheme";
import type { Role } from "@/data/types";
import { moduleTagline, moduleTitle, t, type MessageKey } from "@/i18n";

const TOTAL_EXERCISES = ALL_LESSONS.reduce((n, r) => n + r.lesson.exercises.length, 0);

const DOTS = { backgroundImage: "radial-gradient(rgb(20 20 20 / 0.14) 1.2px, transparent 1.4px)", backgroundSize: "22px 22px" };

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

const BTN = "inline-flex min-h-13 items-center justify-center gap-2 rounded-control px-7 py-3.5 text-base font-bold transition active:scale-[0.98]";

/** Pantalla de inicio pública: qué es la plataforma, una prueba real y el acceso. */
export function LandingPage() {
  const { quickLogin } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<Role | null>(null);

  async function demo(role: Role) {
    setBusy(role);
    try {
      await quickLogin(role);
      navigate(homeFor(role));
    } finally {
      setBusy(null);
    }
  }

  const links = [
    { label: t("learn.nav"), to: PATHS.learn },
    { label: t("landing.nav.modules"), onClick: () => scrollTo("modulos") },
    { label: t("landing.nav.try"), onClick: () => scrollTo("prueba") },
    { label: t("landing.nav.features"), onClick: () => scrollTo("funciones") },
  ];

  const stats: [string | number, MessageKey][] = [
    [MODULES.length, "landing.stat.modules"],
    [ALL_LESSONS.length, "landing.stat.lessons"],
    [TOTAL_EXERCISES, "landing.stat.exercises"],
  ];

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <PublicHeader links={links} />

      <main>
        {/* Portada */}
        <section aria-labelledby="hero-title" className="on-accent relative overflow-hidden bg-accent text-on-accent" style={DOTS}>
          <span aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full border-[44px] border-[#141414]/10" />
          <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="lg:col-span-7">
              <h1 id="hero-title" className="max-w-[11ch] text-[3.1rem] font-extrabold leading-[1] sm:text-7xl lg:text-[5.75rem]">
                {t("landing.hero.title")}
              </h1>
              <p className="mt-7 max-w-[50ch] text-lg font-medium leading-snug sm:text-xl">{t("landing.hero.text")}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link to={PATHS.register} className={`${BTN} bg-[#141414] text-white shadow-[0_14px_30px_-14px_rgb(0_0_0/0.7)] hover:opacity-90`}>
                  {t("landing.hero.cta")}
                  <ArrowRight className="size-5" aria-hidden="true" />
                </Link>
                <Link to={PATHS.login} className={`${BTN} border-2 border-[#141414] hover:bg-[#141414]/10`}>
                  {t("landing.hero.login")}
                </Link>
              </div>
              <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
                {t("landing.hero.tryLabel")}
                {(["student", "learner", "teacher"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    disabled={busy !== null}
                    onClick={() => demo(r)}
                    className="min-h-10 rounded-lg px-2 font-bold underline decoration-[#141414] decoration-2 underline-offset-4 hover:bg-[#141414]/10 disabled:opacity-60"
                  >
                    {busy === r ? t("landing.hero.entering") : t(r === "student" ? "landing.hero.asStudent" : r === "learner" ? "landing.hero.asLearner" : "landing.hero.asTeacher")}
                  </button>
                ))}
              </p>
            </div>

            <div className="lg:col-span-5">
              <CorrectionDemo />
            </div>
          </div>
        </section>

        {/* Cifras */}
        <div className="on-brand bg-[#141414] text-white">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 sm:grid-cols-4">
            {stats.map(([value, label], i) => (
              <div key={label} className={`px-4 py-6 sm:px-6 ${i % 2 === 1 ? "border-l border-white/10" : ""} ${i > 1 ? "border-t border-white/10 sm:border-t-0" : ""} ${i === 2 ? "sm:border-l sm:border-white/10" : ""}`}>
                <dd className="font-display text-3xl font-extrabold text-accent lg:text-4xl">{value}</dd>
                <dt className="text-sm text-white/80">{t(label)}</dt>
              </div>
            ))}
            <div className="border-l border-t border-white/10 px-4 py-6 sm:border-t-0 sm:px-6">
              <dd className="font-display text-3xl font-extrabold text-accent lg:text-4xl">{t("landing.stat.instant")}</dd>
              <dt className="text-sm text-white/80">{t("landing.stat.instantLabel")}</dt>
            </div>
          </dl>
        </div>

        {/* Módulos */}
        <section id="modulos" aria-labelledby="mods-title" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 id="mods-title" className="text-4xl font-extrabold sm:text-5xl lg:sticky lg:top-24">
                {t("landing.mods.title", { n: MODULES.length })}
              </h2>
              <p className="mt-4 max-w-[38ch] text-muted">{t("landing.mods.text")}</p>
            </div>
            <ol className="border-t-4 border-ink lg:col-span-8">
              {MODULES.map((m, i) => {
                const Icon = MODULE_THEME[m.id].icon;
                return (
                  <li key={m.id} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-line py-6 sm:grid-cols-[3.5rem_1fr_auto] sm:gap-x-6">
                    <span className="font-display text-3xl font-extrabold text-muted" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h3 className="flex items-center gap-3 text-2xl font-bold">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-on-accent">
                          <Icon className="size-5" aria-hidden="true" />
                        </span>
                        {moduleTitle(m.id)}
                      </h3>
                      <p className="mt-2 max-w-[56ch] text-muted">{moduleTagline(m.id)}</p>
                      <ul className="mt-3 flex flex-wrap gap-2" aria-label={t("landing.mods.lessonsOf", { module: moduleTitle(m.id) })}>
                        {m.lessons.map((l) => (
                          <li key={l.id} className="rounded-full border border-line bg-surface px-3 py-1 text-sm">
                            {l.title}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p className="col-start-2 mt-3 text-sm font-semibold text-muted sm:col-start-3 sm:mt-1 sm:text-right">
                      {t("landing.mods.count", { n: m.lessons.length })}
                      <span className="block font-normal">{m.level}</span>
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Aprender por tu cuenta */}
        <section id="aprender" aria-labelledby="learn-title" className="scroll-mt-20 border-t border-line bg-brand-wash">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <h2 id="learn-title" className="text-4xl font-extrabold sm:text-5xl">
                {t("landing.learn.title")}
              </h2>
              <p className="mt-4 max-w-[52ch] text-lg text-muted">{t("landing.learn.text")}</p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link to={PATHS.learn} className={`${BTN} bg-ink text-on-brand hover:opacity-90`}>
                  <BookText className="size-5" aria-hidden="true" />
                  {t("landing.learn.read")}
                </Link>
                <Link to={PATHS.register} className={`${BTN} border-2 border-ink hover:bg-ink/5`}>
                  {t("landing.learn.create")}
                </Link>
              </div>
            </div>
            <ul className="space-y-3 lg:col-span-6">
              {(["landing.learn.b1", "landing.learn.b2", "landing.learn.b3"] as const).map((k) => (
                <li key={k} className="flex items-center gap-4 rounded-control border border-line bg-surface p-4 shadow-lift">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-on-accent">
                    <Check className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-semibold">{t(k)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Prueba real */}
        <section id="prueba" aria-labelledby="try-title" className="scroll-mt-20 border-y border-line bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 id="try-title" className="text-4xl font-extrabold sm:text-5xl">
                {t("landing.try.title")}
              </h2>
              <p className="mt-4 max-w-[42ch] text-muted">{t("landing.try.text")}</p>
              <p className="mt-6 flex items-center gap-2 text-sm text-muted">
                <Keyboard className="size-4" aria-hidden="true" />
                {t("landing.try.keys")}
              </p>
            </div>
            <div className="lg:col-span-7">
              <TryIt />
            </div>
          </div>
        </section>

        {/* Voz pasiva en una frase */}
        <section aria-labelledby="flip-title" className="on-brand bg-[#141414] text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 id="flip-title" className="text-4xl font-extrabold sm:text-5xl">
                {t("landing.passive.title")}
              </h2>
              <p className="mt-4 max-w-[40ch] text-white/80">{t("landing.passive.text")}</p>
            </div>
            <div className="lg:col-span-7">
              <SentenceFlip />
            </div>
          </div>
        </section>

        {/* Funciones */}
        <section id="funciones" aria-labelledby="feat-title" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
          <h2 id="feat-title" className="max-w-[20ch] text-4xl font-extrabold sm:text-5xl">
            {t("landing.feat.title")}
          </h2>
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            <article className="rounded-panel border border-line bg-surface p-7 shadow-lift sm:p-9">
              <h3 className="text-2xl font-bold">{t("landing.feat.student")}</h3>
              <p className="mt-1 text-muted">{t("landing.feat.studentNote")}</p>
              <ul className="mt-6 space-y-5">
                <Feature icon={Flame} title={t("landing.feat.s1.title")}>{t("landing.feat.s1.text")}</Feature>
                <Feature icon={RefreshCw} title={t("landing.feat.s2.title")}>{t("landing.feat.s2.text")}</Feature>
                <Feature icon={Trophy} title={t("landing.feat.s3.title")}>{t("landing.feat.s3.text")}</Feature>
                <Feature icon={Volume2} title={t("landing.feat.s4.title")}>{t("landing.feat.s4.text")}</Feature>
              </ul>
            </article>
            <article className="on-brand rounded-panel bg-[#141414] p-7 text-white sm:p-9">
              <h3 className="text-2xl font-bold">{t("landing.feat.teacher")}</h3>
              <p className="mt-1 text-white/75">{t("landing.feat.teacherNote")}</p>
              <ul className="mt-6 space-y-5">
                <Feature dark icon={BarChart3} title={t("landing.feat.t1.title")}>{t("landing.feat.t1.text")}</Feature>
                <Feature dark icon={BookOpenCheck} title={t("landing.feat.t2.title")}>{t("landing.feat.t2.text")}</Feature>
                <Feature dark icon={StickyNote} title={t("landing.feat.t3.title")}>{t("landing.feat.t3.text")}</Feature>
                <Feature dark icon={Download} title={t("landing.feat.t4.title")}>{t("landing.feat.t4.text")}</Feature>
              </ul>
            </article>
          </div>
          <ul className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4" aria-label={t("landing.all.label")}>
            {(
              [
                [Moon, "landing.all.theme"],
                [Keyboard, "landing.all.search"],
                [BookOpenCheck, "landing.all.responsive"],
                [Languages, "landing.all.lang"],
              ] as [typeof Moon, MessageKey][]
            ).map(([Icon, label]) => (
              <li key={label} className="flex items-center gap-3 rounded-control border border-line bg-surface px-4 py-3 font-semibold">
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                {t(label)}
              </li>
            ))}
          </ul>
        </section>

        {/* Llamada final */}
        <section aria-labelledby="cta-title" className="on-accent bg-accent text-on-accent" style={DOTS}>
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:px-6 sm:py-24 md:flex-row md:items-center md:justify-between">
            <h2 id="cta-title" className="max-w-[14ch] text-5xl font-extrabold leading-[1] sm:text-7xl">
              {t("landing.cta.title")}
            </h2>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link to={PATHS.register} className={`${BTN} bg-[#141414] text-white hover:opacity-90`}>
                {t("landing.signUp")}
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
              <Link to={PATHS.login} className={`${BTN} border-2 border-[#141414] hover:bg-[#141414]/10`}>
                {t("landing.signIn")}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

function Feature({ icon: Icon, title, children, dark = false }: { icon: typeof Flame; title: string; children: string; dark?: boolean }) {
  return (
    <li className="flex gap-4">
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${dark ? "bg-accent text-[#141414]" : "bg-ink text-on-brand"}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="font-semibold">{title}</p>
        <p className={`text-sm ${dark ? "text-white/75" : "text-muted"}`}>{children}</p>
      </div>
    </li>
  );
}

const SAMPLE = (() => {
  const passive = MODULES.find((m) => m.id === "passive");
  return (passive?.lessons.flatMap((l) => l.exercises) ?? []).filter((e) => e.type === "choice").slice(0, 3);
})();

/** Ejercicio de verdad del módulo, sin guardar nada: sirve para ver la corrección y la explicación. */
function TryIt() {
  const [i, setI] = useState(0);
  const exercise = SAMPLE[i % SAMPLE.length];
  if (!exercise || exercise.type !== "choice") return null;
  return (
    <div className="rounded-panel border border-line bg-paper p-5 shadow-lift sm:p-8">
      <p className="mb-5 text-sm font-semibold text-muted">{t("landing.try.example", { i: (i % SAMPLE.length) + 1, n: SAMPLE.length })}</p>
      <ChoiceExercise key={exercise.id + i} exercise={exercise} isLast={false} onResolve={() => {}} onNext={() => setI((n) => n + 1)} />
    </div>
  );
}
