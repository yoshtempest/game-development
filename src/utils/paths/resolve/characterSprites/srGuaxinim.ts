import { playerPathSrGuaxinimHabilities } from "@/utils/paths/index";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";

/** O Bites the Dust do SrGuaxinim substitui a pose genérica de habilidade. */
export function resolveSrGuaxinimSprite(
  character: string,
  state: PlayerState,
): string | null {
  if (character === "srGuaxinim" && ALL_PREDICATES.isAbilityTrigger(state)) {
    return playerPathSrGuaxinimHabilities(`/bitesTheDust/srGuaxinimSeeing.webp`);
  }
  return null;
}
