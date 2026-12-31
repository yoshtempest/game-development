import type { NpcType } from "@/data/npc/npc";

export const NPC_LEVELS: Partial<Record<NpcType, number>> = {
  jhowsimar: 1,
  vigiaJoaquim: 3,
  vigiaJoao: 6,
  vigiaLando: 8,
  vandinhaFragment: 3,
  deise: 7,
  maugrelo: 9,
  slimita: 5,
  manim: 16,
  denis: 18,
  srGuaxinim: 10,
  trueVandinha: 50,
  hungryKing: 11,
  neimito: 13,
  planetarySisters: 14,
  evilMorty: 60,
  // Vem depois do Evil Morty, já de Portal Gun na mão.
  doofusJerry: 65,
  netali: 14,
  // Sem entrada a luta caía no nível 1, mesmo contra um lendário.
  maurao: 15,
  rickPrime: 20,
  rickToxico: 30,
  technoblade: 40,
  // Sobem no anzol da barragem.
  hungryFish: 12,
  leviathan: 25,
  // Chefes da sala dos portais: o nível acompanha a trava de cada mundo.
  ains: 18,
  theStrongestManUnderTheHeavens: 45,
  theBlackKnight: 50,
  // Casa em chamas de Bocaina, que só abre no nível 50.
  baal: 50,
  sukuna: 50,
  theDevourerOfWorlds: 60,
  theMasterPiece: 65,
  untrackedMonster: 70,
  theFirstNightmare: 80,
  theChaosCreator: 90,
  ouroboros: 100,
};

export function getNpcLevel(npcType: string): number {
  return NPC_LEVELS[npcType as NpcType] ?? 1;
}
