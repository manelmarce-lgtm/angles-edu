import { LogoMark } from "@/components/Logo";
import { t } from "@/i18n";

export function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <LogoMark className="size-14 animate-pop" />
        <p className="text-sm font-medium text-muted">{t("shell.splash")}</p>
      </div>
    </div>
  );
}
