import type { CharacterId } from "@/data/characters/list";
import { getBattleCompanions } from "@/data/npc";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import { COMPANION_SPAWN_GAP } from "@/data/npc";
import { FRIENDLY_PVP_LEVEL } from "@/gameRules/battle/friendlyPvp";

export function getBattlePlayerLevel(
  pvpFriendly: boolean,
  progressLevel: number | undefined,
  forcedPlayerLevel?: number,
): number {
  if (pvpFriendly) return FRIENDLY_PVP_LEVEL;
  if (forcedPlayerLevel != null) return forcedPlayerLevel;
  return progressLevel ?? 1;
}

/** Lista de summons-companheiros iniciais (NPC secundários da batalha). */
export function getInitialCompanionSpawns(npcType: string): Array<{ type: string; x: number }> {
  return getBattleCompanions(npcType).map((companion) => ({
    type: companion,
    x: BATTLE_SPAWN.npc.x - COMPANION_SPAWN_GAP,
  }));
}

export type BattleStageCharacterId = CharacterId;
