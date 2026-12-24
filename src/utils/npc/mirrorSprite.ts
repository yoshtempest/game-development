import type { CharacterId } from "@/data/characters/list";
import type { NPCBattleState } from "@/utils/types/npc/npc";
import { playerPath } from "@/utils/paths";
import { getYraStandInSprite } from "@/utils/paths/resolve/characterSprites/yra";
import { resolveBattleSprite } from "@/utils/paths/resolve/resolveBattleSprite";

/** NPC que veste o corpo do personagem do jogador (issue #669). */
export const MIRROR_NPC: NpcType = "otherSelf";

const MIRROR_STATES: Partial<Record<NPCBattleState["state"], PlayerState>> = {
  walk: "walk",
  run: "run",
  attack: "attack",
};

export function getMirrorSprite(
  character: CharacterId,
  state: NPCBattleState["state"],
): string {
  const pose = MIRROR_STATES[state] ?? "idle";
  // Poses que o jogador resolve com arma, combo ou substituto da arte que falta.
  if (character === "drika") {
    return resolveBattleSprite(character, pose, "withKnife");
  }
  if (character === "ematron" && pose === "attack") {
    return playerPath("/ematron/inFight/attacks/punch.webp");
  }
  if (character === "yra" && (pose === "walk" || pose === "run")) {
    return getYraStandInSprite(pose);
  }
  return resolveBattleSprite(character, pose);
}

/** Retrato de corpo inteiro que todo personagem jogável tem. */
export function getMirrorPortrait(character: string): string {
  return playerPath(`/${character}/movement/right.webp`);
}
