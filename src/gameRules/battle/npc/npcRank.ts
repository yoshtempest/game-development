/** Ordem de força das classes de NPC, para regras que valem "de X para cima". */
const CLASS_RANK: Record<NPCClass, number> = {
  common: 0,
  rare: 1,
  epic: 2,
  boss: 3,
  legendary: 4,
  supreme: 5,
  omega: 6,
};

export function isAtLeastClass(npcClass: NPCClass, floor: NPCClass): boolean {
  return CLASS_RANK[npcClass] >= CLASS_RANK[floor];
}

export function isBossOrAbove(npcClass: NPCClass): boolean {
  return isAtLeastClass(npcClass, "boss");
}
