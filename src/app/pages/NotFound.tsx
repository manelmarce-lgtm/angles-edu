import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { useAuth } from "../AuthContext";
import { PATHS, homeFor } from "../paths";

export function NotFound() {
  const { user } = useAuth();
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <section className="max-w-md text-center" aria-labelledby="nf-title">
        <LogoMark className="mx-auto size-12" />
        <span className="mx-auto mt-8 grid size-16 place-items-center rounded-2xl bg-brand-soft text-brand-deep">
          <Compass className="size-8" aria-hidden="true" />
        </span>
        <h1 id="nf-title" className="mt-6 text-3xl font-extrabold sm:text-4xl">
          No encontramos esta página
        </h1>
        <p className="mt-3 text-muted">La dirección no existe o se ha movido. Vuelve al inicio y sigue desde ahí.</p>
        <Link
          to={user ? homeFor(user.role) : PATHS.login}
          className="mt-8 inline-flex min-h-12 items-center rounded-control bg-brand px-6 font-semibold text-on-brand transition hover:bg-brand-deep active:scale-[0.98]"
        >
          {user ? "Ir a mi inicio" : "Ir a iniciar sesión"}
        </Link>
      </section>
    </main>
  );
}
