import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/app/AuthContext";
import { PATHS } from "@/app/paths";
import { t } from "@/i18n";

/** Invitación a crear una cuenta de autodidacta. Solo se ve sin sesión. */
export function GuestCallout({ className = "" }: { className?: string }) {
  const { user } = useAuth();
  if (user) return null;
  return (
    <section aria-labelledby="guest-title" className={`on-accent rounded-panel bg-accent p-6 text-on-accent sm:p-8 ${className}`}>
      <h2 id="guest-title" className="text-2xl font-extrabold sm:text-3xl">
        {t("learn.guest.title")}
      </h2>
      <p className="mt-2 max-w-xl font-medium">{t("learn.guest.text")}</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Link
          to={PATHS.register}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-[#141414] px-6 font-bold text-white transition hover:opacity-90 active:scale-[0.98]"
        >
          {t("learn.guest.cta")}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link
          to={PATHS.login}
          className="inline-flex min-h-12 items-center justify-center rounded-control border-2 border-[#141414] px-6 font-bold transition hover:bg-[#141414]/10"
        >
          {t("learn.guest.login")}
        </Link>
      </div>
    </section>
  );
}
