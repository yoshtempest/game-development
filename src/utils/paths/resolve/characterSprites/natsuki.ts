import {
  NATSUKI_ATTACK_SPRITES,
  NATSUKI_SPHERE_SETUP_SPRITES,
} from "@/utils/paths/player/constants";
import { playerPath } from "@/utils/paths/player/playerPath";
import { playerPathNatsukiHabilities } from "@/utils/paths/index";
import { stateData } from "@/gameRules/battle/playerStates";

/** Esferas, Muryōkūsho, cura e ataques do Natsuki. */
export function resolveNatsukiSprite(
  character: string,
  state: PlayerState,
): string | null {
  if (character !== "natsuki") return null;
  if (state === "mostHonored") {
    return playerPath(`/natsuki/inFight/mostHonored.webp`);
  }
  // A fusão (purple) e o domínio têm sprites próprios, fora do Setup.
  if (state === "purpleJunction") {
    return playerPathNatsukiHabilities(`/purple/junction.webp`);
  }
  if (state === "rioiki") {
    return playerPathNatsukiHabilities(`/domainExpansion/rioiki.webp`);
  }
  if (state === "heal" || state === "heal2") {
    return playerPathNatsukiHabilities(`/heal/${state}.webp`);
  }
  const sphereSprite = stateData(NATSUKI_SPHERE_SETUP_SPRITES, state);
  if (sphereSprite) {
    return playerPathNatsukiHabilities(`/Setup/${sphereSprite}.webp`);
  }
  const attackSprite = stateData(NATSUKI_ATTACK_SPRITES, state);
  if (attackSprite) {
    return playerPath(`/natsuki/inFight/attacks/${attackSprite}.webp`);
  }
  return null;
}
