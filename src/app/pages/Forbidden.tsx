import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import type { PublicUser, Role } from "@/data/types";
import { roleLabel, t } from "@/i18n";
import { homeFor } from "../paths";
import { AppShell } from "../layouts/AppShell";

export function Forbidden({ requiredRole, user }: { requiredRole: Role; user: PublicUser }) {
  return (
    <AppShell>
      <section className="mx-auto max-w-xl py-10 text-center sm:py-20" aria-labelledby="forbidden-title">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-verb-soft text-danger">
          <ShieldAlert className="size-8" aria-hidden="true" />
        </span>
        <h1 id="forbidden-title" className="mt-6 text-3xl font-extrabold sm:text-4xl">
          {t("shell.forbidden.title")}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-muted">
          {t("shell.forbidden.text", { required: roleLabel(requiredRole).toLowerCase(), current: roleLabel(user.role).toLowerCase() })}
        </p>
        <Link
          to={homeFor(user.role)}
          className="mt-8 inline-flex min-h-12 items-center rounded-control bg-brand px-6 font-semibold text-on-brand transition hover:bg-brand-deep active:scale-[0.98]"
        >
          {t("shell.forbidden.back")}
        </Link>
      </section>
    </AppShell>
  );
}
