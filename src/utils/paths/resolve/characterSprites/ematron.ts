import {
  EMATRON_ATTACK_SPRITES,
  EMATRON_HABILITIES_SPRITES,
} from "@/utils/paths/player/constants";
import { playerPath } from "@/utils/paths/player/playerPath";
import { playerPathEmatronHabilities } from "@/utils/paths/index";
import { stateData } from "@/gameRules/battle/playerStates";

/** Genki Dama, habilidades e ataques do Ematron. */
export function resolveEmatronSprite(
  character: string,
  state: PlayerState,
): string | null {
  if (character !== "ematron") return null;
  // A subida do Genki Dama reusa `falling.webp` de `inFight/jump/`.
  if (state === "genkiDamaRising") {
    return playerPath(`/ematron/inFight/jump/falling.webp`);
  }
  const abilitySprite = stateData(EMATRON_HABILITIES_SPRITES, state);
  if (abilitySprite) {
    return playerPathEmatronHabilities(`/${abilitySprite}.webp`);
  }
  const attackSprite = stateData(EMATRON_ATTACK_SPRITES, state);
  if (attackSprite) {
    return playerPath(`/ematron/inFight/attacks/${attackSprite}.webp`);
  }
  return null;
}
