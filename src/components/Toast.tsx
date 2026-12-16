import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { Award, Check, Info, X } from "lucide-react";
import { t as tr } from "@/i18n";

type Tone = "info" | "success" | "achievement";
interface ToastItem {
  id: number;
  message: string;
  tone: Tone;
}

const ToastContext = createContext<((message: string, tone?: Tone) => void) | null>(null);

/** Avisos breves y no bloqueantes. Se leen en voz alta con el lector de pantalla (aria-live). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), []);
  const push = useCallback(
    (message: string, tone: Tone = "success") => {
      const id = nextId.current++;
      setItems((all) => [...all.slice(-2), { id, message, tone }]);
      window.setTimeout(() => dismiss(id), tone === "achievement" ? 6000 : 4000);
    },
    [dismiss],
  );
  const value = useMemo(() => push, [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="no-print pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6"
      >
        {items.map((t) => {
          const Icon = t.tone === "achievement" ? Award : t.tone === "success" ? Check : Info;
          return (
            <div
              key={t.id}
              className="pointer-events-auto flex max-w-md animate-pop items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-on-brand shadow-lift"
            >
              <span className={`grid size-7 shrink-0 place-items-center rounded-full ${t.tone === "achievement" ? "bg-accent text-on-accent" : "bg-on-brand/15"}`}>
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span>{t.message}</span>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label={tr("shell.toast.close")}
                className="-mr-1 grid size-8 place-items-center rounded-full hover:bg-on-brand/15"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de <ToastProvider>");
  return ctx;
}
