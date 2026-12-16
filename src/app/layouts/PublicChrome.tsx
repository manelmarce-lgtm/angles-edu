import { Link, NavLink, Outlet } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { t } from "@/i18n";
import { useAuth } from "../AuthContext";
import { PATHS, homeFor } from "../paths";

export interface PublicLink {
  label: string;
  to?: string;
  onClick?: () => void;
}

const LINK = "min-h-10 rounded-lg px-3 text-sm font-semibold transition";

/** Cabecera de las pantallas públicas (portada y teoría abierta). */
export function PublicHeader({ links }: { links: PublicLink[] }) {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" aria-label={t("landing.home", { app: t("app.name") })} className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label={t("landing.nav.label")} className="ml-6 hidden items-center gap-1 lg:flex">
          {links.map((l) =>
            l.to ? (
              <NavLink
                key={l.label}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  `inline-flex items-center ${LINK} ${isActive ? "bg-ink text-on-brand" : "text-muted hover:bg-ink/5 hover:text-ink"}`
                }
              >
                {l.label}
              </NavLink>
            ) : (
              <button key={l.label} type="button" onClick={l.onClick} className={`${LINK} text-muted hover:bg-ink/5 hover:text-ink`}>
                {l.label}
              </button>
            ),
          )}
        </nav>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <LanguageSwitch className="hidden sm:inline-flex" />
          <ThemeToggle className="hidden sm:inline-grid" />
          {user ? (
            <Link
              to={homeFor(user.role)}
              className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-xl bg-accent px-4 text-sm font-bold text-on-accent transition hover:brightness-95 active:scale-[0.97]"
            >
              {t("landing.goPanel")}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <>
              <Link to={PATHS.login} className="hidden min-h-10 items-center rounded-xl px-3 text-sm font-semibold transition hover:bg-ink/5 sm:inline-flex">
                {t("landing.signIn")}
              </Link>
              <Link
                to={PATHS.register}
                className="inline-flex min-h-10 items-center whitespace-nowrap rounded-xl bg-accent px-4 text-sm font-bold text-on-accent transition hover:brightness-95 active:scale-[0.97]"
              >
                {t("landing.signUp")}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
        <p className="flex items-center gap-3 text-sm text-muted">
          <span className="rounded-md bg-white px-1.5 py-1">
            <img src="./mmj-logo.png" alt="" width="48" height="27" className="h-auto w-12" />
          </span>
          {t("auth.creator")}
        </p>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <LanguageSwitch />
          {t("landing.footer.theme")}
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}

export function publicLinks(): PublicLink[] {
  return [
    { label: t("landing.nav.home"), to: "/" },
    { label: t("learn.nav"), to: PATHS.learn },
  ];
}

/** Marco de las pantallas públicas que no son la portada (por ejemplo, la teoría abierta). */
export function PublicShell() {
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <PublicHeader links={publicLinks()} />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
