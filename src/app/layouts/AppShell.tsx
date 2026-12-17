import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { BookText, ChartNoAxesColumn, GraduationCap, House, Library, LogOut, RefreshCw, Search, Sprout, UsersRound } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CommandPalette } from "@/features/search/CommandPalette";
import type { Role } from "@/data/types";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { roleLabel, t, type MessageKey } from "@/i18n";
import { useAuth } from "../AuthContext";
import { LEARN_IN_APP, PATHS, REVIEW_PATH, accountFor, homeFor } from "../paths";

const NAV: Record<Role, { to: string; label: MessageKey; icon: typeof House; end?: boolean }[]> = {
  student: [
    { to: PATHS.student, label: "shell.nav.home", icon: House, end: true },
    { to: LEARN_IN_APP, label: "shell.nav.learn", icon: BookText },
    { to: `${PATHS.student}/modulos`, label: "shell.nav.modules", icon: Library },
    { to: REVIEW_PATH, label: "shell.nav.review", icon: RefreshCw },
    { to: `${PATHS.student}/progreso`, label: "shell.nav.progress", icon: ChartNoAxesColumn },
  ],
  teacher: [{ to: PATHS.teacher, label: "shell.nav.panel", icon: UsersRound, end: true }],
  learner: [],
};
NAV.learner = NAV.student;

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
      document.title = h1 ? `${h1} · ${t("app.name")}` : `${t("app.name")} - ${t("app.tagline")}`;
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

  const RoleIcon = user.role === "teacher" ? UsersRound : user.role === "learner" ? Sprout : GraduationCap;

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
        {t("shell.skip")}
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-3 lg:gap-6 sm:px-6">
          <Link to={homeFor(user.role)} aria-label={t("shell.home.aria", { name: t("app.name") })} className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label={t("shell.nav.main")} className="hidden flex-1 items-center gap-1 sm:flex">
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
                <Icon className="hidden size-4 xl:block" aria-hidden="true" />
                {t(label)}
              </NavLink>
            ))}
          </nav>
          <div className="flex-1 sm:hidden" />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t("shell.search")}
              aria-keyshortcuts="Control+K Meta+K"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl px-2.5 text-sm font-semibold text-muted transition hover:bg-ink/5 hover:text-ink lg:border lg:border-line lg:px-3"
            >
              <Search className="size-5 lg:size-4" aria-hidden="true" />
              <span className="hidden xl:inline">{t("shell.search")}</span>
              <kbd className="hidden whitespace-nowrap rounded border border-line px-1.5 text-xs 2xl:inline">Ctrl K</kbd>
            </button>
            <LanguageSwitch className="hidden lg:inline-flex" />
            <ThemeToggle />
            <Link
              to={accountFor(user.role)}
              aria-label={t("shell.account.aria", { name: user.name, role: roleLabel(user.role) })}
              className="flex min-w-0 shrink-0 items-center gap-2.5 rounded-full text-right transition hover:opacity-80"
            >
              <span className="hidden max-w-[11rem] min-w-0 leading-tight 2xl:block">
                <span className="block truncate text-sm font-semibold" title={user.name}>{user.name}</span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap text-sm text-muted">
                  <RoleIcon className="size-3" aria-hidden="true" />
                  {roleLabel(user.role)}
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
              aria-label={t("shell.logout")}
              title={t("shell.logout")}
              className="ml-1 hidden size-10 place-items-center rounded-xl border border-line transition hover:border-ink/40 hover:bg-brand-wash active:scale-[0.97] sm:inline-grid"
            >
              <LogOut className="size-4" aria-hidden="true" />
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
        aria-label={t("shell.nav.mobile")}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
      >
        <ul className="mx-auto grid max-w-md" style={{ gridTemplateColumns: `repeat(${NAV[user.role].length}, minmax(0, 1fr))` }}>
          {NAV[user.role].map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex min-h-16 flex-col items-center justify-center gap-1 px-0.5 text-center text-[11px] font-semibold leading-tight transition ${
                    isActive ? "text-ink" : "text-muted"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`grid h-7 w-14 place-items-center rounded-full transition ${isActive ? "bg-accent text-on-accent" : ""}`}>
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    {t(label)}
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
