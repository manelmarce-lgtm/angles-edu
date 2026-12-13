import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  ChartNoAxesColumn,
  CornerDownLeft,
  House,
  Library,
  LogOut,
  Moon,
  RefreshCw,
  Search,
  Settings,
  Sun,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/app/AuthContext";
import { PATHS, REVIEW_PATH, accountFor } from "@/app/paths";
import { MODULES } from "@/content";
import { listStudents } from "@/data/userRepo";
import { useTheme } from "@/lib/theme";
import { studentPath } from "@/features/teacher/StudentTable";

interface Item {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: LucideIcon;
  run: () => void;
}

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Todas las palabras buscadas deben aparecer; puntúa mejor lo que empieza por ellas. */
function score(item: Item, tokens: string[]): number {
  const label = fold(item.label);
  const hay = `${label} ${fold(item.hint ?? "")}`;
  let total = 0;
  for (const t of tokens) {
    if (!hay.includes(t)) return -1;
    total += label.startsWith(t) ? 0 : label.split(/\s+/).some((w) => w.startsWith(t)) ? 1 : 2;
  }
  return total;
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const returnFocus = useRef<HTMLElement | null>(null);

  const items = useMemo<Item[]>(() => {
    if (!user) return [];
    const go = (to: string) => () => navigate(to);
    const list: Item[] = [];
    if (user.role === "student") {
      list.push(
        { id: "p-home", group: "Ir a", label: "Inicio", icon: House, run: go(PATHS.student) },
        { id: "p-mods", group: "Ir a", label: "Módulos", icon: Library, run: go(`${PATHS.student}/modulos`) },
        { id: "p-review", group: "Ir a", label: "Repaso de errores", hint: "repasar fallos practicar", icon: RefreshCw, run: go(REVIEW_PATH) },
        { id: "p-prog", group: "Ir a", label: "Mi progreso", hint: "logros notas racha", icon: ChartNoAxesColumn, run: go(`${PATHS.student}/progreso`) },
      );
      for (const m of MODULES) {
        for (const l of m.lessons) {
          list.push({
            id: `l-${m.id}-${l.id}`,
            group: "Lecciones",
            label: l.title,
            hint: m.title,
            icon: BookOpen,
            run: go(`${PATHS.student}/modulos/${m.id}/${l.id}`),
          });
        }
      }
    } else {
      list.push({ id: "p-panel", group: "Ir a", label: "Panel del profesor", hint: "alumnos grupo", icon: UsersRound, run: go(PATHS.teacher) });
      try {
        for (const s of listStudents(user)) {
          list.push({ id: `s-${s.id}`, group: "Estudiantes", label: s.name, hint: s.email, icon: UserRound, run: go(studentPath(s.id)) });
        }
      } catch {
        /* sin permiso: no se listan alumnos */
      }
    }
    list.push(
      { id: "p-account", group: "Ir a", label: "Mi cuenta", hint: "perfil contraseña ajustes", icon: Settings, run: go(accountFor(user.role)) },
      {
        id: "a-theme",
        group: "Acciones",
        label: theme.resolved === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro",
        hint: "tema apariencia",
        icon: theme.resolved === "dark" ? Sun : Moon,
        run: () => theme.set(theme.resolved === "dark" ? "light" : "dark"),
      },
      {
        id: "a-logout",
        group: "Acciones",
        label: "Cerrar sesión",
        icon: LogOut,
        run: () => {
          logout();
          navigate(PATHS.login, { replace: true });
        },
      },
    );
    return list;
  }, [user, navigate, theme, logout]);

  const results = useMemo(() => {
    const tokens = fold(query).split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return items.filter((i) => i.group !== "Lecciones" && i.group !== "Estudiantes").concat(items.filter((i) => i.group === "Estudiantes").slice(0, 4));
    return items
      .map((item) => ({ item, s: score(item, tokens) }))
      .filter((r) => r.s >= 0)
      .sort((a, b) => a.s - b.s)
      .slice(0, 9)
      .map((r) => r.item);
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setActive(0);
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => returnFocus.current?.focus?.();
  }, [open]);

  useEffect(() => setActive(0), [query]);

  if (!open) return null;

  function choose(item: Item | undefined) {
    if (!item) return;
    onClose();
    item.run();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === "Tab") {
      e.preventDefault(); // el foco se queda dentro del buscador
    }
  }

  let lastGroup = "";
  return (
    <div className="no-print fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]" onKeyDown={onKeyDown}>
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscador"
        className="relative w-full max-w-xl animate-pop overflow-hidden rounded-panel border border-line bg-surface shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)]"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-5 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[active] ? `${listId}-${results[active].id}` : undefined}
            aria-autocomplete="list"
            aria-label="Buscar lecciones, páginas o acciones"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={user?.role === "teacher" ? "Buscar estudiantes o ir a…" : "Buscar lecciones o ir a…"}
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
          />
          <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 text-xs font-semibold text-muted sm:block">Esc</kbd>
        </div>
        <ul id={listId} role="listbox" aria-label="Resultados" className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-8 text-center text-muted">Nada coincide con «{query}». Prueba con otra palabra.</li>}
          {results.map((item, i) => {
            const header = item.group !== lastGroup ? item.group : null;
            lastGroup = item.group;
            const Icon = item.icon;
            return (
              <li key={item.id} role="presentation">
                {header && <p className="px-3 pb-1 pt-3 text-xs font-semibold text-muted">{header}</p>}
                <div
                  id={`${listId}-${item.id}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => choose(item)}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 ${i === active ? "bg-ink text-on-brand" : ""}`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate font-semibold">{item.label}</span>
                  {item.hint && item.group !== "Ir a" && item.group !== "Acciones" && (
                    <span className={`hidden truncate text-sm sm:block ${i === active ? "opacity-70" : "text-muted"}`}>{item.hint}</span>
                  )}
                  {i === active && <CornerDownLeft className="size-4 shrink-0 opacity-70" aria-hidden="true" />}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
