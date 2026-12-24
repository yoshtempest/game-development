import type { NpcType } from "@/data/npc/npc";

/** Um monstro da masmorra do dojô (issue #83). */
export type DungeonMonster = {
  npcType: NpcType;
  level: number;
  /** Marca a vitória; é o que abre a cela seguinte. */
  flag: FlagId;
  gridX: number;
  gridY: number;
};

/**
 * As celas, na ordem em que se abrem. São os monstros que o bestiário põe em
 * Bocaina e que não tinham luta em lugar nenhum.
 */
export const DUNGEON_MONSTERS = [
  { npcType: "figurantOfBaalCult", level: 20, flag: "dungeon_cultist", gridX: 3, gridY: 7 },
  { npcType: "baiano", level: 26, flag: "dungeon_baiano", gridX: 3, gridY: 3 },
  { npcType: "duque", level: 32, flag: "dungeon_duque", gridX: 6, gridY: 3 },
  { npcType: "lupita", level: 40, flag: "dungeon_lupita", gridX: 10, gridY: 3 },
  { npcType: "muyMacho", level: 48, flag: "dungeon_muyMacho", gridX: 13, gridY: 3 },
] as const satisfies readonly DungeonMonster[];

const DUNGEON_BATTLE_PREFIX = "/battle/dungeon/";

export function getDungeonBattleRoute(npcType: string): string {
  return `${DUNGEON_BATTLE_PREFIX}${npcType}`;
}
