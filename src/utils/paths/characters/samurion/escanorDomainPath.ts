import { playerPath } from "@/utils/paths/player/playerPath";

/** Artes do domínio do modo Escanor que não são pose de batalha. */
export function escanorDomainPath(
  file: "sun" | "ashes" | "background",
): string {
  return playerPath(
    `/samurion/inFight/Escanor/habilities/domainExpansion/${file}.webp`,
  );
}
