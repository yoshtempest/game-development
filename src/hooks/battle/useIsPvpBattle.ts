import { useLocation } from "react-router";
import { ROUTE_TO_BATTLE_KEY } from "@/data/battle/config";

export function useIsPvpBattle(): boolean {
  const { pathname } = useLocation();
  return ROUTE_TO_BATTLE_KEY[pathname] === "pvp";
}
