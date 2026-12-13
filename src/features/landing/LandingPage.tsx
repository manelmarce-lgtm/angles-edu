import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BarChart3, BookOpenCheck, Download, Flame, Keyboard, Moon, RefreshCw, StickyNote, Trophy, Volume2 } from "lucide-react";
import { useAuth } from "@/app/AuthContext";
import { PATHS, homeFor } from "@/app/paths";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ALL_LESSONS, MODULES } from "@/content";
import { SentenceFlip } from "@/features/auth/SentenceFlip";
import { ChoiceExercise } from "@/features/student/lesson/ChoiceExercise";
import { MODULE_THEME } from "@/features/student/moduleTheme";
import type { Role } from "@/data/types";

const TOTAL_EXERCISES = ALL_LESSONS.reduce((n, r) => n + r.lesson.exercises.length, 0);

const RULED = {
  backgroundImage:
    "repeating-linear-gradient(to bottom, transparent 0, transparent 47px, rgb(255 255 255 / 0.05) 47px, rgb(255 255 255 / 0.05) 48px)",
};

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/** Pantalla de inicio pública: qué es la plataforma, una prueba real y el acceso. */
export function LandingPage() {
  const { user, quickLogin } = useAuth();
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

  return (
    <div className="min-h-dvh bg-paper text-ink">
      {/* Cabecera */}
      <header className="on-brand sticky top-0 z-30 border-b border-white/10 bg-night/95 text-white backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="Anglès, inicio" className="shrink-0">
            <Logo className="text-white" />
          </Link>
          <nav aria-label="Secciones" className="ml-6 hidden items-center gap-1 md:flex">
            {[
              ["modulos", "Módulos"],
              ["prueba", "Pruébalo"],
              ["funciones", "Funciones"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                className="min-h-10 rounded-lg px-3 text-sm font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                {label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <Link
                to={homeFor(user.role)}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-bold text-on-accent transition hover:brightness-95 active:scale-[0.97]"
              >
                Ir a mi panel
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to={PATHS.login}
                  className="inline-flex min-h-10 items-center rounded-xl px-3 text-sm font-semibold text-white/90 transition hover:bg-white/10"
                >
                  Entrar
                </Link>
                <Link
                  to={PATHS.register}
                  className="inline-flex min-h-10 items-center rounded-xl bg-accent px-4 text-sm font-bold text-on-accent transition hover:brightness-95 active:scale-[0.97]"
                >
                  Crear cuenta
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Portada */}
        <section aria-labelledby="hero-title" className="on-brand relative overflow-hidden bg-night text-white" style={RULED}>
          <div className="mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <h1 id="hero-title" className="max-w-[14ch] text-[2.75rem] font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
                Inglés con corrección al instante.
              </h1>
              <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-white/85">
                Cinco módulos de gramática, vocabulario y lectura. Cada ejercicio te explica por qué una respuesta está bien o mal,
                y tu profesor ve cómo avanzas.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  to={PATHS.register}
                  className="inline-flex min-h-13 items-center justify-center gap-2 rounded-control bg-accent px-7 py-3.5 text-base font-bold text-on-accent shadow-[0_12px_30px_-12px_rgb(255_221_51/0.55)] transition hover:brightness-95 active:scale-[0.98]"
                >
                  Crear cuenta de estudiante
                  <ArrowRight className="size-5" aria-hidden="true" />
                </Link>
                <Link
                  to={PATHS.login}
                  className="inline-flex min-h-13 items-center justify-center rounded-control border border-white/30 px-7 py-3.5 text-base font-semibold transition hover:bg-white/10 active:scale-[0.98]"
                >
                  Ya tengo cuenta
                </Link>
              </div>
              <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/80">
                Probar sin registrarte:
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => demo("student")}
                  className="min-h-10 rounded-lg px-2 font-semibold text-white underline decoration-accent decoration-2 underline-offset-4 hover:bg-white/10 disabled:opacity-60"
                >
                  {busy === "student" ? "Entrando…" : "como estudiante"}
                </button>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => demo("teacher")}
                  className="min-h-10 rounded-lg px-2 font-semibold text-white underline decoration-accent decoration-2 underline-offset-4 hover:bg-white/10 disabled:opacity-60"
                >
                  {busy === "teacher" ? "Entrando…" : "como profesor"}
                </button>
              </p>
            </div>

            <div className="lg:col-span-5 lg:pt-3">
              <div className="rounded-panel border border-white/15 bg-white/[0.05] p-6 sm:p-8">
                <h2 className="mb-5 text-lg font-bold text-white/90">La voz pasiva, en una frase</h2>
                <SentenceFlip />
              </div>
            </div>
          </div>

          <dl className="mx-auto grid max-w-6xl grid-cols-2 border-t border-white/10 sm:grid-cols-4">
            {[
              [MODULES.length, "módulos"],
              [ALL_LESSONS.length, "lecciones"],
              [TOTAL_EXERCISES, "ejercicios"],
              ["Al momento", "corrección y explicación"],
            ].map(([value, label], i) => (
              <div key={label} className={`px-4 py-6 sm:px-6 ${i % 2 === 1 ? "border-l border-white/10" : ""} ${i > 1 ? "border-t border-white/10 sm:border-t-0" : ""} ${i === 2 ? "sm:border-l sm:border-white/10" : ""}`}>
                <dd className="font-display text-3xl font-extrabold">{value}</dd>
                <dt className="text-sm text-white/75">{label}</dt>
              </div>
            ))}
          </dl>
        </section>

        {/* Módulos */}
        <section id="modulos" aria-labelledby="mods-title" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 id="mods-title" className="text-4xl font-extrabold sm:text-5xl">
                Un temario en cinco módulos
              </h2>
              <p className="mt-4 max-w-[38ch] text-muted">Van en orden, pero puedes empezar por el que necesites. La plataforma te recomienda el siguiente paso.</p>
            </div>
            <ol className="border-t-2 border-ink lg:col-span-8">
              {MODULES.map((m, i) => {
                const Icon = MODULE_THEME[m.id].icon;
                return (
                  <li key={m.id} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-line py-6 sm:grid-cols-[3.5rem_1fr_auto] sm:gap-x-6">
                    <span className="font-display text-3xl font-extrabold text-muted" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h3 className="flex items-center gap-3 text-2xl font-bold">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-ink text-on-brand">
                          <Icon className="size-5" aria-hidden="true" />
                        </span>
                        {m.title}
                      </h3>
                      <p className="mt-2 max-w-[56ch] text-muted">{m.tagline}</p>
                      <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Lecciones de ${m.title}`}>
                        {m.lessons.map((l) => (
                          <li key={l.id} className="rounded-full border border-line bg-surface px-3 py-1 text-sm">
                            {l.title}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p className="col-start-2 mt-3 text-sm font-semibold text-muted sm:col-start-3 sm:mt-1 sm:text-right">
                      {m.lessons.length} lecciones
                      <span className="block font-normal">{m.level}</span>
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Prueba real */}
        <section id="prueba" aria-labelledby="try-title" className="scroll-mt-20 border-y border-line bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 id="try-title" className="text-4xl font-extrabold sm:text-5xl">
                Pruébalo ahora
              </h2>
              <p className="mt-4 max-w-[42ch] text-muted">
                Este es un ejercicio real del módulo Passive Voice. Elige una respuesta y mira cómo se corrige y se explica.
              </p>
              <p className="mt-6 flex items-center gap-2 text-sm text-muted">
                <Keyboard className="size-4" aria-hidden="true" />
                También puedes usar las teclas 1, 2, 3… y Enter.
              </p>
            </div>
            <div className="lg:col-span-7">
              <TryIt />
            </div>
          </div>
        </section>

        {/* Funciones */}
        <section id="funciones" aria-labelledby="feat-title" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
          <h2 id="feat-title" className="max-w-[20ch] text-4xl font-extrabold sm:text-5xl">
            Una vista para quien aprende y otra para quien enseña
          </h2>
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            <article className="rounded-panel border border-line bg-surface p-7 shadow-lift sm:p-9">
              <h3 className="text-2xl font-bold">Estudiante</h3>
              <p className="mt-1 text-muted">Solo ve su propio progreso.</p>
              <ul className="mt-6 space-y-5">
                <Feature icon={Flame} title="Racha, nota media y siguiente lección">
                  Un inicio que te dice qué hacer hoy.
                </Feature>
                <Feature icon={RefreshCw} title="Repaso de errores">
                  Vuelve a practicar solo lo que fallaste, hasta acertarlo.
                </Feature>
                <Feature icon={Trophy} title="Logros">
                  Nueve metas, desde la primera lección hasta el temario completo.
                </Feature>
                <Feature icon={Volume2} title="Escucha los ejemplos">
                  Pronunciación en inglés con un toque.
                </Feature>
              </ul>
            </article>
            <article className="on-brand rounded-panel bg-night p-7 text-white sm:p-9">
              <h3 className="text-2xl font-bold">Profesor</h3>
              <p className="mt-1 text-white/75">Ve a todo el grupo y solo él.</p>
              <ul className="mt-6 space-y-5">
                <Feature dark icon={BarChart3} title="Panel con gráficas y tabla">
                  Avance, nota media y los temas donde más se falla.
                </Feature>
                <Feature dark icon={BookOpenCheck} title="Alertas y detalle por alumno">
                  Detecta quién lleva días sin entrar o va con nota baja.
                </Feature>
                <Feature dark icon={StickyNote} title="Notas privadas">
                  Apunta qué reforzar con cada estudiante.
                </Feature>
                <Feature dark icon={Download} title="Exporta e imprime">
                  CSV para Excel e informes listos para imprimir.
                </Feature>
              </ul>
            </article>
          </div>
          <ul className="mt-5 grid gap-3 text-sm sm:grid-cols-3" aria-label="Para todos">
            {[
              [Moon, "Modo claro y oscuro"],
              [Keyboard, "Buscador con Ctrl + K"],
              [BookOpenCheck, "Funciona en móvil, tablet y ordenador"],
            ].map(([Icon, label]) => {
              const I = Icon as typeof Moon;
              return (
                <li key={label as string} className="flex items-center gap-3 rounded-control border border-line bg-surface px-4 py-3 font-semibold">
                  <I className="size-5 shrink-0" aria-hidden="true" />
                  {label as string}
                </li>
              );
            })}
          </ul>
        </section>

        {/* Llamada final */}
        <section aria-labelledby="cta-title" className="bg-accent text-on-accent">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:px-6 sm:py-20 md:flex-row md:items-center md:justify-between">
            <h2 id="cta-title" className="max-w-[18ch] text-4xl font-extrabold sm:text-5xl">
              Empieza con tu primera lección
            </h2>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to={PATHS.register}
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-control bg-[#141414] px-7 py-3.5 text-base font-bold text-white transition hover:opacity-90 active:scale-[0.98]"
              >
                Crear cuenta
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
              <Link
                to={PATHS.login}
                className="inline-flex min-h-13 items-center justify-center rounded-control border-2 border-[#141414] px-7 py-3.5 text-base font-bold transition hover:bg-[#141414]/10 active:scale-[0.98]"
              >
                Entrar
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <p className="flex items-center gap-3 text-sm text-muted">
            <span className="rounded-md bg-white px-1.5 py-1">
              <img src="./mmj-logo.png" alt="" width="48" height="27" className="h-auto w-12" />
            </span>
            Creado por Manel Marce Jimenez
          </p>
          <div className="flex items-center gap-3 text-sm text-muted">
            Apariencia
            <ThemeToggle />
          </div>
        </div>
      </footer>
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
      <p className="mb-5 text-sm font-semibold text-muted">
        Ejemplo {(i % SAMPLE.length) + 1} de {SAMPLE.length}
      </p>
      <ChoiceExercise key={exercise.id + i} exercise={exercise} isLast={false} onResolve={() => {}} onNext={() => setI((n) => n + 1)} />
    </div>
  );
}
