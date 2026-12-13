import { LogoMark } from "@/components/Logo";

export function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <LogoMark className="size-14 animate-pop" />
        <p className="text-sm font-medium text-muted">Preparando tu espacio…</p>
      </div>
    </div>
  );
}
