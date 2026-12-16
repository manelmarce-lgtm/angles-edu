import { useLocation } from "react-router-dom";
import { LEARN_IN_APP, PATHS } from "@/app/paths";

/** La teoría se ve igual dentro de la app (con sesión) y en abierto; solo cambia la ruta base. */
export function useLearnBase(): string {
  const { pathname } = useLocation();
  return pathname.startsWith(LEARN_IN_APP) ? LEARN_IN_APP : PATHS.learn;
}
