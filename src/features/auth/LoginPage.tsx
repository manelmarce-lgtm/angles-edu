import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftRight, Eye, EyeOff, GraduationCap, RotateCcw, Sprout, TriangleAlert, UsersRound } from "lucide-react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PATHS } from "@/app/paths";
import { useAuth } from "@/app/AuthContext";
import { ALL_LESSONS, MODULES } from "@/content";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/data/seed";
import { clearAll, isStoragePersistent, readJSON, writeJSON } from "@/data/storage";
import type { Role } from "@/data/types";
import { roleLabel, t, type MessageKey } from "@/i18n";
import { MIN_PASSWORD_LENGTH, AuthError } from "./authService";
import { CorrectionDemo } from "./CorrectionDemo";

const ROLE_OPTIONS: { role: Role; icon: typeof GraduationCap; hint: MessageKey }[] = [
  { role: "student", icon: GraduationCap, hint: "auth.role.student.hint" },
  { role: "teacher", icon: UsersRound, hint: "auth.role.teacher.hint" },
];

const TOTAL_EXERCISES = ALL_LESSONS.reduce((n, r) => n + r.lesson.exercises.length, 0);

const KIND_OPTIONS: { role: "student" | "learner"; icon: typeof GraduationCap; label: MessageKey; hint: MessageKey }[] = [
  { role: "student", icon: GraduationCap, label: "auth.kind.student", hint: "auth.kind.student.hint" },
  { role: "learner", icon: Sprout, label: "auth.kind.learner", hint: "auth.kind.learner.hint" },
];

type Busy = "form" | Role | null;

export function LoginPage({ mode }: { mode: "login" | "register" }) {
  const { login, register, quickLogin } = useAuth();
  const isRegister = mode === "register";

  const [role, setRole] = useState<Role>("student");
  const [kind, setKind] = useState<"student" | "learner">("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<AuthError | Error | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const authError = error instanceof AuthError ? error : null;
  const fieldError = (field: "name" | "email" | "password") => (authError?.field === field ? authError.message : undefined);
  const formError = error && !authError?.field ? error.message : null;

  useEffect(() => {
    if (!authError?.field) return;
    (formRef.current?.elements.namedItem(authError.field) as HTMLElement | null)?.focus();
  }, [authError]);

  async function run(kind: Busy, action: () => Promise<unknown>) {
    setError(null);
    setBusy(kind);
    try {
      await action();
      // La redirección la hace <PublicOnly> en cuanto hay sesión.
    } catch (e) {
      setError(e instanceof Error ? e : new Error(t("auth.unexpected")));
      setBusy(null);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void run("form", () => (isRegister ? register({ name, email, password, kind }) : login({ email, password, role })));
  }

  const otherRole: Role = role === "student" ? "teacher" : "student";
  const loading = busy !== null;
  const link = "font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:bg-accent/40";

  return (
    <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
      {/* Panel de marca */}
      <aside
        className="on-accent relative flex flex-col overflow-hidden bg-accent px-5 py-4 text-on-accent sm:px-10 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:px-14 lg:py-10"
        style={{ backgroundImage: "radial-gradient(rgb(20 20 20 / 0.14) 1.2px, transparent 1.4px)", backgroundSize: "22px 22px" }}
      >
        <span aria-hidden="true" className="pointer-events-none absolute -right-28 -top-28 size-80 rounded-full border-[36px] border-[#141414]/10" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-24 hidden size-96 rounded-full bg-[#141414]/[0.06] lg:block" />

        <div className="relative flex items-center justify-between gap-3">
          <Link to="/" aria-label={t("auth.back", { app: t("app.name") })} className="inline-flex min-h-11 w-fit items-center rounded-lg">
            <Logo />
          </Link>
          <div className="flex items-center gap-1.5 lg:hidden">
            <LanguageSwitch className="border-[#141414]/25 bg-white/40" />
            <ThemeToggle className="!text-[#141414] hover:!bg-[#141414]/10" />
          </div>
        </div>

        <h1 className="sr-only lg:hidden">{t("auth.hero.title")}</h1>

        <div className="relative hidden lg:my-auto lg:block lg:py-8">
          <h1 className="max-w-[13ch] text-[clamp(2.8rem,4.9vw,5.4rem)] font-extrabold leading-[1] tracking-tight">
            {t("auth.hero.title")}
          </h1>
          <p className="mt-6 max-w-[44ch] text-lg font-medium leading-snug">{t("auth.hero.text")}</p>
          <CorrectionDemo className="mt-9 max-w-xl" />
        </div>

        <dl className="relative hidden gap-x-10 border-t-2 border-[#141414] pt-5 lg:[@media(min-height:820px)]:flex">
          {[
            [MODULES.length, "auth.stat.modules"],
            [ALL_LESSONS.length, "auth.stat.lessons"],
            [TOTAL_EXERCISES, "auth.stat.exercises"],
          ].map(([value, label]) => (
            <div key={label as string}>
              <dd className="font-display text-4xl font-extrabold leading-none">{value}</dd>
              <dt className="mt-1 text-sm font-semibold">{t(label as MessageKey)}</dt>
            </div>
          ))}
        </dl>
      </aside>

      {/* Formulario */}
      <main className="flex flex-col px-4 pb-10 pt-8 sm:px-8 lg:min-h-dvh lg:pb-8 lg:pt-6">
        <div className="hidden items-center justify-end gap-1.5 lg:flex">
          <LanguageSwitch />
          <ThemeToggle />
        </div>

        <div className="mx-auto flex w-full max-w-lg flex-1 xl:max-w-xl flex-col justify-center lg:py-6">
          {!isStoragePersistent() && (
            <p role="status" className="mb-6 flex gap-2.5 rounded-control bg-accent-soft p-3.5 text-sm text-ink">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {t("auth.noStorage")}
            </p>
          )}

          <h2 className="text-5xl font-extrabold sm:text-6xl">{isRegister ? t("auth.register.title") : t("auth.login.title")}</h2>
          <p className="mt-3 text-lg text-muted">{isRegister ? t("auth.register.sub") : t("auth.login.sub")}</p>

          <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-9 space-y-6">
            {!isRegister && (
              <fieldset>
                <legend className="mb-2 text-base font-semibold">{t("auth.role.legend")}</legend>
                <div className="grid grid-cols-2 gap-3">
                  {ROLE_OPTIONS.map(({ role: value, icon: Icon, hint }) => (
                    <label key={value} className="cursor-pointer">
                      <input
                        type="radio"
                        name="role"
                        value={value}
                        checked={role === value}
                        onChange={() => {
                          setRole(value);
                          setError(null);
                        }}
                        className="peer sr-only"
                      />
                      <span className="flex h-full flex-col gap-1.5 rounded-control border-2 border-line bg-surface p-4 transition hover:border-ink/40 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-on-brand peer-checked:[&_.hint]:text-on-brand/80 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ink">
                        <Icon className="size-6" aria-hidden="true" />
                        <span className="font-display text-xl font-bold leading-tight">{roleLabel(value)}</span>
                        <span className="hint text-sm leading-snug text-muted">{t(hint)}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {isRegister && (
              <fieldset>
                <legend className="mb-2 text-base font-semibold">{t("auth.kind.legend")}</legend>
                <div className="grid grid-cols-2 gap-3">
                  {KIND_OPTIONS.map(({ role: value, icon: Icon, label, hint }) => (
                    <label key={value} className="cursor-pointer">
                      <input
                        type="radio"
                        name="kind"
                        value={value}
                        checked={kind === value}
                        onChange={() => setKind(value)}
                        className="peer sr-only"
                      />
                      <span className="flex h-full flex-col gap-1.5 rounded-control border-2 border-line bg-surface p-4 transition hover:border-ink/40 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-on-brand peer-checked:[&_.hint]:text-on-brand/80 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ink">
                        <Icon className="size-6" aria-hidden="true" />
                        <span className="font-display text-xl font-bold leading-tight">{t(label)}</span>
                        <span className="hint text-sm leading-snug text-muted">{t(hint)}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {isRegister && (
              <Field
                label={t("auth.field.name")}
                name="name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={fieldError("name")}
              />
            )}
            <Field
              label={t("auth.field.email")}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldError("email")}
            />
            <Field
              label={t("auth.field.password")}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldError("password")}
              hint={isRegister ? t("auth.field.passwordHint", { n: MIN_PASSWORD_LENGTH }) : undefined}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? t("auth.password.hide") : t("auth.password.show")}
                  aria-pressed={showPassword}
                  className="grid size-10 place-items-center rounded-lg text-muted transition hover:bg-ink/5 hover:text-ink"
                >
                  {showPassword ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
                </button>
              }
            />

            {formError && (
              <div key={formError} role="alert" className="animate-shake rounded-control bg-danger-soft p-3.5 text-sm font-medium text-danger">
                <p>{formError}</p>
                {authError?.code === "wrong_role" && (
                  <button
                    type="button"
                    onClick={() => {
                      setRole(otherRole);
                      setError(null);
                    }}
                    className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-3 font-semibold text-[#141414] shadow-sm transition hover:bg-accent"
                  >
                    <ArrowLeftRight className="size-4" aria-hidden="true" />
                    {t("auth.switchTo", { role: roleLabel(otherRole) })}
                  </button>
                )}
              </div>
            )}

            <Button
              type="submit"
              block
              variant={!isRegister && role === "teacher" ? "ink" : "accent"}
              loading={busy === "form"}
              disabled={loading}
              className="min-h-16 text-lg"
            >
              {isRegister ? t("auth.submit.register") : t("auth.submit.login", { role: roleLabel(role).toLowerCase() })}
            </Button>
          </form>

          <p className="mt-6 text-center text-base text-muted">
            {isRegister ? (
              <>
                {t("auth.haveAccount")}{" "}
                <Link to={PATHS.login} className={link}>
                  {t("auth.signInLink")}
                </Link>
              </>
            ) : role === "student" ? (
              <>
                {t("auth.firstTime")}{" "}
                <Link to={PATHS.register} className={link}>
                  {t("auth.createLink")}
                </Link>
              </>
            ) : (
              t("auth.teacherNoSignup")
            )}
          </p>

          <div className="mt-6 space-y-1.5 rounded-control bg-ink/5 p-3.5 text-sm text-muted">
            <p>{t("auth.local")}</p>
            {isRegister && <p>{t("auth.teacherNote")}</p>}
          </div>

          {/* Acceso rápido */}
          <section aria-labelledby="quick-title" className="mt-8 rounded-panel border-2 border-ink bg-surface p-5 sm:p-6">
            <h3 id="quick-title" className="font-display text-2xl font-bold">
              {t("auth.quick.title")}
            </h3>
            <p className="mt-1 text-base text-muted">{t("auth.quick.text")}</p>
            <div className="mt-4 grid gap-3">
              {(["teacher", "student", "learner"] as const).map((r) => (
                <Button
                  key={r}
                  type="button"
                  variant={r === "teacher" ? "ink" : r === "student" ? "accent" : "outline"}
                  loading={busy === r}
                  disabled={loading}
                  onClick={() => void run(r, () => quickLogin(r))}
                  className="min-h-14 flex-col items-start justify-center gap-0.5 px-5 py-2 text-left text-base sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="flex items-center gap-2.5">
                    {r === "teacher" ? <UsersRound className="size-4" aria-hidden="true" /> : r === "student" ? <GraduationCap className="size-4" aria-hidden="true" /> : <Sprout className="size-4" aria-hidden="true" />}
                    {t("auth.quick.enterAs", { role: roleLabel(r).toLowerCase() })}
                  </span>
                  <span className="text-sm font-normal opacity-80">{DEMO_ACCOUNTS[r].name}</span>
                </Button>
              ))}
            </div>
            <details className="mt-4 text-sm">
              <summary className="inline-flex min-h-11 items-center rounded-md font-semibold underline decoration-accent decoration-2 underline-offset-4">
                {t("auth.creds.summary")}
              </summary>
              <dl className="mt-3 space-y-1.5 rounded-control bg-paper p-3 font-mono text-[13px]">
                <div>
                  <dt className="inline text-muted">{t("auth.creds.teacher")}</dt>
                  <dd className="inline">{DEMO_ACCOUNTS.teacher.email}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">{t("auth.creds.student")}</dt>
                  <dd className="inline">{DEMO_ACCOUNTS.student.email}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">{t("auth.creds.learner")}</dt>
                  <dd className="inline">{DEMO_ACCOUNTS.learner.email}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">{t("auth.creds.password")}</dt>
                  <dd className="inline">{DEMO_PASSWORD}</dd>
                </div>
              </dl>
              <ResetDemo />
            </details>
          </section>

          <p className="mt-8 flex items-center justify-center gap-2.5 text-sm text-muted">
            <span className="rounded-md bg-white px-1.5 py-1">
              <img src="./mmj-logo.png" alt="" width="48" height="27" className="h-auto w-12" />
            </span>
            {t("auth.creator")}
          </p>
        </div>
      </main>
    </div>
  );
}

/** Vuelve a los datos de demostración originales (útil antes de presentar la plataforma). */
function ResetDemo() {
  const [sure, setSure] = useState(false);
  if (!sure) {
    return (
      <button
        type="button"
        onClick={() => setSure(true)}
        className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-md font-semibold text-muted underline underline-offset-4 hover:text-ink"
      >
        <RotateCcw className="size-4" aria-hidden="true" />
        {t("auth.reset.button")}
      </button>
    );
  }
  return (
    <div role="alert" className="mt-3 rounded-control border border-danger/30 bg-danger-soft p-3">
      <p className="text-sm text-ink">{t("auth.reset.warning")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            // El idioma y el tema son preferencias de la persona, no datos de demostración.
            const lang = readJSON<string>("lang");
            const theme = readJSON<string>("theme");
            clearAll();
            if (lang) writeJSON("lang", lang);
            if (theme) writeJSON("theme", theme);
            window.location.reload();
          }}
          className="min-h-10 rounded-lg bg-danger px-4 text-sm font-semibold text-on-danger active:scale-[0.97]"
        >
          {t("auth.reset.confirm")}
        </button>
        <button type="button" onClick={() => setSure(false)} className="min-h-10 rounded-lg border border-line bg-surface px-4 text-sm font-semibold">
          {t("auth.reset.cancel")}
        </button>
      </div>
    </div>
  );
}
