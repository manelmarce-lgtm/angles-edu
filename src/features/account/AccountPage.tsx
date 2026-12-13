import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Download, LogOut, Trash2 } from "lucide-react";
import { useAuth, useCurrentUser } from "@/app/AuthContext";
import { PATHS } from "@/app/paths";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { ThemeSelect } from "@/components/ThemeToggle";
import { useToast } from "@/components/Toast";
import { getAttempts, getRuns, resetMyProgress } from "@/data/progressRepo";
import { ROLE_LABEL } from "@/data/types";
import { AuthError, MIN_PASSWORD_LENGTH, changeMyPassword, updateMyName } from "@/features/auth/authService";
import { downloadFile } from "@/lib/csv";
import { formatDate } from "@/lib/format";

export function AccountPage() {
  const { logout } = useAuth();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const toast = useToast();

  return (
    <div className="mx-auto max-w-3xl">
      <header className="flex items-center gap-4">
        <Avatar name={user.name} tone={user.avatarTone} className="size-16 text-xl" />
        <div className="min-w-0">
          <h1 className="truncate text-3xl font-extrabold sm:text-4xl">Mi cuenta</h1>
          <p className="text-muted">
            {ROLE_LABEL[user.role]} · {user.email} · desde el {formatDate(user.createdAt)}
          </p>
        </div>
      </header>

      <div className="mt-8 space-y-5">
        <NameForm />
        <PasswordForm />

        <Card title="Apariencia" note="Elige cómo quieres ver la plataforma. «Sistema» sigue el ajuste de tu dispositivo.">
          <ThemeSelect />
        </Card>

        {user.role === "student" && (
          <Card title="Tus datos" note="Todo se guarda solo en este navegador. Puedes llevarte una copia o empezar de cero.">
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const data = { cuenta: { nombre: user.name, correo: user.email }, lecciones: getRuns(user, user.id), respuestas: getAttempts(user, user.id) };
                  downloadFile("mis-datos-angles.json", JSON.stringify(data, null, 2), "application/json");
                  toast("Descargaste una copia de tus datos.");
                }}
              >
                <Download className="size-4" aria-hidden="true" />
                Descargar mis datos
              </Button>
              <ResetProgress
                onConfirm={() => {
                  resetMyProgress(user);
                  toast("Tu progreso se borró. Puedes empezar de nuevo.", "info");
                }}
              />
            </div>
          </Card>
        )}

        <Card title="Sesión">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              logout();
              navigate(PATHS.login, { replace: true });
            }}
          >
            <LogOut className="size-4" aria-hidden="true" />
            Cerrar sesión
          </Button>
        </Card>
      </div>
    </div>
  );
}

function NameForm() {
  const { setUser } = useAuth();
  const user = useCurrentUser();
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [error, setError] = useState<string>();
  function submit(e: FormEvent) {
    e.preventDefault();
    try {
      const updated = updateMyName(user, name);
      setUser(updated);
      setError(undefined);
      toast("Nombre actualizado.");
    } catch (err) {
      setError(err instanceof AuthError ? err.message : "No se pudo guardar el nombre.");
    }
  }
  return (
    <Card title="Perfil" note="Así te ven en la plataforma.">
      <form onSubmit={submit} noValidate className="grid gap-4 sm:max-w-md">
        <Field label="Nombre y apellidos" value={name} onChange={(e) => setName(e.target.value)} error={error} autoComplete="name" />
        <Field label="Correo electrónico" value={user.email} readOnly hint="El correo identifica tu cuenta y no se puede cambiar." />
        <div>
          <Button type="submit" disabled={name.trim() === user.name}>
            Guardar nombre
          </Button>
        </div>
      </form>
    </Card>
  );
}

function PasswordForm() {
  const user = useCurrentUser();
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [errors, setErrors] = useState<{ current?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await changeMyPassword(user, current, next);
      setCurrent("");
      setNext("");
      setErrors({});
      toast("Contraseña cambiada.");
    } catch (err) {
      if (err instanceof AuthError) setErrors({ [err.field === "current" ? "current" : "password"]: err.message });
      else setErrors({ password: "No se pudo cambiar la contraseña." });
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card title="Contraseña" note={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres.`}>
      <form onSubmit={submit} noValidate className="grid gap-4 sm:max-w-md">
        <Field label="Contraseña actual" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} error={errors.current} autoComplete="current-password" />
        <Field label="Nueva contraseña" type="password" value={next} onChange={(e) => setNext(e.target.value)} error={errors.password} autoComplete="new-password" />
        <div>
          <Button type="submit" loading={busy} disabled={!current || !next}>
            Cambiar contraseña
          </Button>
        </div>
      </form>
    </Card>
  );
}

function Card({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-panel border border-line bg-surface p-6 shadow-lift">
      <h2 className="text-xl font-bold">{title}</h2>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ResetProgress({ onConfirm }: { onConfirm: () => void }) {
  const [sure, setSure] = useState(false);
  if (!sure) {
    return (
      <Button type="button" variant="outline" onClick={() => setSure(true)}>
        <Trash2 className="size-4" aria-hidden="true" />
        Borrar mi progreso
      </Button>
    );
  }
  return (
    <div role="alert" className="w-full rounded-control border border-danger/40 bg-danger-soft p-4">
      <p className="font-semibold text-ink">¿Seguro? Se borran todas tus lecciones, notas y logros. No se puede deshacer.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            onConfirm();
            setSure(false);
          }}
          className="min-h-11 rounded-lg bg-danger px-4 text-sm font-semibold text-on-danger active:scale-[0.97]"
        >
          Sí, borrar mi progreso
        </button>
        <Button type="button" variant="outline" className="min-h-11" onClick={() => setSure(false)}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}
