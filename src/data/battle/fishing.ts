import type { NpcType } from "@/data/npc/npc";

/** Luta de cada monstro que pode subir no anzol. */
export const FISHING_BATTLE_ROUTES: Partial<Record<NpcType, string>> = {
  hungryFish: "/battle/hungryfish",
  leviathan: "/battle/leviathan",
};

/** Pet que a barragem dá. Não cai de NPC nenhum: a pesca é o caminho dele. */
export const FISHING_PET_ID = "pet_crocodile";
