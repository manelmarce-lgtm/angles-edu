import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftRight, Eye, EyeOff, GraduationCap, RotateCcw, TriangleAlert, UsersRound } from "lucide-react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { Logo } from "@/components/Logo";
import { PATHS } from "@/app/paths";
import { useAuth } from "@/app/AuthContext";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/data/seed";
import { clearAll, isStoragePersistent } from "@/data/storage";
import { ROLE_LABEL, type Role } from "@/data/types";
import { MIN_PASSWORD_LENGTH, AuthError } from "./authService";
import { SentenceFlip } from "./SentenceFlip";

const ROLE_OPTIONS: { role: Role; icon: typeof GraduationCap; hint: string; checked: string }[] = [
  {
    role: "student",
    icon: GraduationCap,
    hint: "Haz ejercicios y sigue tu progreso",
    checked: "peer-checked:border-brand peer-checked:bg-brand-wash",
  },
  {
    role: "teacher",
    icon: UsersRound,
    hint: "Consulta el avance de tu grupo",
    checked: "peer-checked:border-ink peer-checked:bg-ink/[0.04]",
  },
];

type Busy = "form" | Role | null;

export function LoginPage({ mode }: { mode: "login" | "register" }) {
  const { login, register, quickLogin } = useAuth();
  const isRegister = mode === "register";

  const [role, setRole] = useState<Role>("student");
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
      setError(e instanceof Error ? e : new Error("No se pudo completar la acción. Inténtalo de nuevo."));
      setBusy(null);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void run("form", () =>
      isRegister ? register({ name, email, password }) : login({ email, password, role }),
    );
  }

  const otherRole: Role = role === "student" ? "teacher" : "student";
  const loading = busy !== null;

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      {/* Panel de marca */}
      <aside
        className="on-brand flex flex-col bg-night px-6 py-6 text-white sm:px-10 lg:sticky lg:top-0 lg:h-dvh lg:px-14 lg:py-12"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, transparent 0, transparent 47px, rgb(255 255 255 / 0.06) 47px, rgb(255 255 255 / 0.06) 48px)",
        }}
      >
        <Link to="/" aria-label="Anglès, volver al inicio" className="inline-flex w-fit rounded-lg">
          <Logo className="text-white" />
        </Link>

        <div className="mt-8 lg:my-auto lg:max-w-xl">
          <h1 className="hidden text-5xl font-extrabold leading-[1.02] lg:block xl:text-6xl">
            Practica inglés y recibe corrección al instante.
          </h1>
          <p className="mt-5 hidden max-w-md text-lg text-white/90 lg:block">
            Gramática, vocabulario y lectura con ejercicios que te explican por qué una respuesta está bien o mal.
          </p>
          <div className="lg:mt-12">
            <SentenceFlip />
          </div>
        </div>
      </aside>

      {/* Formulario */}
      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-8 lg:py-12">
        <div className="w-full max-w-md">
          {!isStoragePersistent() && (
            <p role="status" className="mb-6 flex gap-2.5 rounded-control bg-accent-soft p-3.5 text-sm text-ink">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              Tu navegador no permite guardar datos. Puedes usar la app, pero tu progreso se perderá al cerrar o recargar.
            </p>
          )}

          <h2 className="text-3xl font-extrabold sm:text-4xl">
            {isRegister ? "Crea tu cuenta de estudiante" : "Inicia sesión"}
          </h2>
          <p className="mt-2 text-muted">
            {isRegister ? "Empieza a practicar en menos de un minuto." : "Elige tu perfil y entra con tu correo."}
          </p>

          <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-7 space-y-5">
            {!isRegister && (
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">Entro como</legend>
                <div className="grid grid-cols-2 gap-3">
                  {ROLE_OPTIONS.map(({ role: value, icon: Icon, hint, checked }) => (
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
                      <span
                        className={`flex h-full flex-col gap-1.5 rounded-control border-2 border-line bg-surface p-4 transition hover:border-ink/30 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-brand ${checked}`}
                      >
                        <Icon className="size-6" aria-hidden="true" />
                        <span className="font-display text-lg font-bold leading-tight">{ROLE_LABEL[value]}</span>
                        <span className="text-xs leading-snug text-muted">{hint}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {isRegister && (
              <Field
                label="Nombre y apellidos"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={fieldError("name")}
              />
            )}
            <Field
              label="Correo electrónico"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldError("email")}
            />
            <Field
              label="Contraseña"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldError("password")}
              hint={isRegister ? `Mínimo ${MIN_PASSWORD_LENGTH} caracteres.` : undefined}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={showPassword}
                  className="grid size-10 place-items-center rounded-lg text-muted transition hover:bg-ink/5 hover:text-ink"
                >
                  {showPassword ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
                </button>
              }
            />

            {formError && (
              <div
                key={formError}
                role="alert"
                className="animate-shake rounded-control bg-danger-soft p-3.5 text-sm font-medium text-danger"
              >
                <p>{formError}</p>
                {authError?.code === "wrong_role" && (
                  <button
                    type="button"
                    onClick={() => {
                      setRole(otherRole);
                      setError(null);
                    }}
                    className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-3 font-semibold text-ink shadow-sm transition hover:bg-brand-wash"
                  >
                    <ArrowLeftRight className="size-4" aria-hidden="true" />
                    Cambiar a {ROLE_LABEL[otherRole]}
                  </button>
                )}
              </div>
            )}

            <Button
              type="submit"
              block
              variant={!isRegister && role === "teacher" ? "ink" : "brand"}
              loading={busy === "form"}
              disabled={loading}
            >
              {isRegister ? "Crear cuenta" : `Entrar como ${ROLE_LABEL[role].toLowerCase()}`}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted">
            {isRegister ? (
              <>
                ¿Ya tienes cuenta?{" "}
                <Link to={PATHS.login} className="font-semibold text-brand-deep underline underline-offset-4">
                  Inicia sesión
                </Link>
              </>
            ) : role === "student" ? (
              <>
                ¿Primera vez?{" "}
                <Link to={PATHS.register} className="font-semibold text-brand-deep underline underline-offset-4">
                  Crea tu cuenta de estudiante
                </Link>
              </>
            ) : (
              "Las cuentas de profesor no se pueden crear desde esta pantalla."
            )}
          </p>

          {/* Acceso rápido */}
          <section aria-labelledby="quick-title" className="mt-8 rounded-panel border border-dashed border-ink/25 bg-surface/60 p-4 sm:p-5">
            <h3 id="quick-title" className="font-display text-lg font-bold">
              Acceso rápido de prueba
            </h3>
            <p className="mt-1 text-sm text-muted">Entra con 1 clic en una cuenta de demostración.</p>
            <div className="mt-4 grid gap-3">
              {(["teacher", "student"] as const).map((r) => (
                <Button
                  key={r}
                  type="button"
                  variant="outline"
                  loading={busy === r}
                  disabled={loading}
                  onClick={() => void run(r, () => quickLogin(r))}
                  className="justify-between px-4 text-left"
                >
                  <span className="flex items-center gap-2.5">
                    {r === "teacher" ? (
                      <UsersRound className="size-4" aria-hidden="true" />
                    ) : (
                      <GraduationCap className="size-4" aria-hidden="true" />
                    )}
                    Entrar como {ROLE_LABEL[r].toLowerCase()}
                  </span>
                  <span className="text-sm font-normal text-muted">{DEMO_ACCOUNTS[r].name}</span>
                </Button>
              ))}
            </div>
            <details className="mt-4 text-sm">
              <summary className="inline-block rounded-md font-semibold text-brand-deep underline underline-offset-4">
                Ver credenciales de prueba
              </summary>
              <dl className="mt-3 space-y-1.5 rounded-control bg-paper p-3 font-mono text-[13px]">
                <div>
                  <dt className="inline text-muted">Profesor: </dt>
                  <dd className="inline">{DEMO_ACCOUNTS.teacher.email}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">Estudiante: </dt>
                  <dd className="inline">{DEMO_ACCOUNTS.student.email}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">Contraseña: </dt>
                  <dd className="inline">{DEMO_PASSWORD}</dd>
                </div>
              </dl>
              <ResetDemo />
            </details>
          </section>

          <p className="mt-8 flex items-center justify-center gap-2.5 text-xs text-muted">
            <span className="rounded-md bg-white px-1.5 py-1">
              <img src="./mmj-logo.png" alt="" width="48" height="27" className="h-auto w-12" />
            </span>
            Creado por Manel Marce Jimenez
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
        Restablecer datos de demostración
      </button>
    );
  }
  return (
    <div role="alert" className="mt-3 rounded-control border border-danger/30 bg-danger-soft p-3">
      <p className="text-sm text-ink">
        Se borrarán las cuentas nuevas y todo el progreso de este navegador. Volverás a los datos de ejemplo.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            clearAll();
            window.location.reload();
          }}
          className="min-h-10 rounded-lg bg-danger px-4 text-sm font-semibold text-on-danger active:scale-[0.97]"
        >
          Sí, restablecer
        </button>
        <button type="button" onClick={() => setSure(false)} className="min-h-10 rounded-lg border border-line bg-surface px-4 text-sm font-semibold">
          Cancelar
        </button>
      </div>
    </div>
  );
}
