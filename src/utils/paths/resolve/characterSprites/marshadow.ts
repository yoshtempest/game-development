import {
  ATOMIC_SPRITES,
  DOMAIN_EXPANSION_SPRITES,
  GRAN_REY_CERO_SPRITES,
  MARSHADOW_ATTACK_SPRITES,
  MARSHADOW_VASTOLORD_SPRITES,
} from "@/utils/paths/player/constants";
import { playerPath } from "@/utils/paths/player/playerPath";
import { playerPathMarshadowHabilities } from "@/utils/paths/index";
import { stateData } from "@/gameRules/battle/playerStates";
import type { MarshadowBattleForm } from "@/utils/paths/characters/marshadow/types";

/** Ataques, Expansões e Forma Vastolord do Marshadow. */
export function resolveMarshadowSprite(
  character: string,
  state: PlayerState,
  form?: MarshadowBattleForm,
): string | null {
  if (character !== "marshadow") return null;
  // Estes golpes só existem na pasta `default/`: a Forma Vastolord tem arte
  // própria e resolve pelo mapa dela, no fim da função.
  const attackSprite =
    form === "vastolordForm"
      ? undefined
      : stateData(MARSHADOW_ATTACK_SPRITES, state);
  if (attackSprite) {
    return playerPath(`/marshadow/inFight/default/attacks/${attackSprite}.webp`);
  }
  const spriteMappings = [
    { sprites: ATOMIC_SPRITES, folder: "atomic" },
    { sprites: DOMAIN_EXPANSION_SPRITES, folder: "domainExpansion" },
    { sprites: GRAN_REY_CERO_SPRITES, folder: "granReyCero" },
  ] as const;
  for (const { sprites, folder } of spriteMappings) {
    const sprite = stateData(sprites, state);
    if (sprite) {
      return playerPathMarshadowHabilities(`/${folder}/${sprite}.webp`);
    }
  }
  if (form === "vastolordForm") {
    const sprite = stateData(MARSHADOW_VASTOLORD_SPRITES, state) ?? "idle/idle";
    return playerPath(`/marshadow/inFight/vastolordForm/${sprite}.webp`);
  }
  return null;
}
