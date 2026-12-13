import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ChartNoAxesColumn, GraduationCap, House, Library, LogOut, RefreshCw, Search, UsersRound } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CommandPalette } from "@/features/search/CommandPalette";
import { ROLE_LABEL, type Role } from "@/data/types";
import { useAuth } from "../AuthContext";
import { PATHS, REVIEW_PATH, accountFor, homeFor } from "../paths";

const NAV: Record<Role, { to: string; label: string; icon: typeof House; end?: boolean }[]> = {
  student: [
    { to: PATHS.student, label: "Inicio", icon: House, end: true },
    { to: `${PATHS.student}/modulos`, label: "Módulos", icon: Library },
    { to: REVIEW_PATH, label: "Repaso", icon: RefreshCw },
    { to: `${PATHS.student}/progreso`, label: "Mi progreso", icon: ChartNoAxesColumn },
  ],
  teacher: [{ to: PATHS.teacher, label: "Panel", icon: UsersRound, end: true }],
};

/** Cabecera común a ambos roles. Sirve contenido por `children` o por rutas anidadas. */
export function AppShell({ children }: { children?: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  const [searchOpen, setSearchOpen] = useState(false);

  // Ctrl/⌘ + K abre el buscador desde cualquier pantalla.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Al cambiar de pantalla: vuelve arriba, pone el foco en el contenido (lectores de pantalla
  // y teclado) y el título de la pestaña refleja la pantalla en la que estás.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const h1 = mainRef.current?.querySelector("h1")?.textContent?.trim();
      document.title = h1 ? `${h1} · Anglès` : "Anglès - Aprende inglés";
      if (firstRender.current) {
        firstRender.current = false;
        return;
      }
      window.scrollTo({ top: 0 });
      mainRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  if (!user) return null;

  const RoleIcon = user.role === "teacher" ? UsersRound : GraduationCap;

  return (
    <div className="min-h-dvh">
      <a
        href="#contenido"
        onClick={(e) => {
          // Con rutas por «#», un enlace a otro «#» cambiaría de pantalla: se mueve el foco a mano.
          e.preventDefault();
          mainRef.current?.focus();
        }}
        className="sr-only z-50 rounded-lg bg-ink px-4 py-2 text-on-brand focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-3 lg:gap-6 sm:px-6">
          <Link to={homeFor(user.role)} aria-label="Anglès, ir al inicio" className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Principal" className="hidden flex-1 items-center gap-1 sm:flex">
            {NAV[user.role].map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-xl px-3 text-sm font-semibold transition ${
                    isActive ? "bg-ink text-on-brand" : "text-muted hover:bg-ink/5 hover:text-ink"
                  }`
                }
              >
                <Icon className="hidden size-4 lg:block" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex-1 sm:hidden" />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar"
              aria-keyshortcuts="Control+K Meta+K"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl px-2.5 text-sm font-semibold text-muted transition hover:bg-ink/5 hover:text-ink lg:border lg:border-line lg:px-3"
            >
              <Search className="size-5 lg:size-4" aria-hidden="true" />
              <span className="hidden lg:inline">Buscar</span>
              <kbd className="hidden rounded border border-line px-1.5 text-xs lg:inline">Ctrl K</kbd>
            </button>
            <ThemeToggle />
            <Link
              to={accountFor(user.role)}
              aria-label={`Mi cuenta (${user.name}, ${ROLE_LABEL[user.role]})`}
              className="flex items-center gap-2.5 rounded-full text-right transition hover:opacity-80"
            >
              <span className="hidden leading-tight lg:block">
                <span className="block text-sm font-semibold">{user.name}</span>
                <span className="inline-flex items-center gap-1 text-xs text-muted">
                  <RoleIcon className="size-3" aria-hidden="true" />
                  {ROLE_LABEL[user.role]}
                </span>
              </span>
              <Avatar name={user.name} tone={user.avatarTone} />
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate(PATHS.login, { replace: true });
              }}
              className="ml-1 inline-flex min-h-10 items-center gap-2 rounded-xl border border-line px-3 text-sm font-semibold transition hover:border-ink/40 hover:bg-brand-wash active:scale-[0.97]"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span className="sr-only lg:not-sr-only">Cerrar sesión</span>
            </button>
          </div>
        </div>
      </header>

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />

      <main ref={mainRef} id="contenido" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-28 pt-8 outline-none sm:px-6 sm:py-12">
        <div key={pathname} className="animate-rise">
          {children ?? <Outlet />}
        </div>
      </main>

      <nav
        aria-label="Principal (móvil)"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
      >
        <ul className={`mx-auto grid max-w-md ${NAV[user.role].length > 1 ? "grid-cols-4" : "grid-cols-1"}`}>
          {NAV[user.role].map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold transition ${
                    isActive ? "text-ink" : "text-muted"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`grid h-7 w-14 place-items-center rounded-full transition ${isActive ? "bg-accent text-on-accent" : ""}`}>
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
