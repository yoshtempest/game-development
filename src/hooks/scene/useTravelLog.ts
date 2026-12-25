import { useEffect } from "react";

import { useFlags } from "@/contexts/FlagContext";
import {
  findTravelPlace,
  isInsideCitadel,
} from "@/gameRules/travel/visitedPlaces";
import { saveVisit } from "@/utils/visitedPlacesStorage";

/**
 * Anota os lugares por onde o jogador passou e troca o comando da Cidadela: o
 * Doofus Jerry assume quando o jogador sai de lá com o Evil Morty vencido.
 */
export function useTravelLog(pathname: string) {
  const { hasFlag, setFlag } = useFlags();
  const isMortyBeaten = hasFlag("evilMorty");

  useEffect(() => {
    if (!findTravelPlace(pathname)) return;
    saveVisit(pathname);
    if (isMortyBeaten && !isInsideCitadel(pathname)) setFlag("doofusJerryRules");
  }, [pathname, isMortyBeaten, setFlag]);
}
