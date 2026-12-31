import type { CharacterId } from "@/data/characters/list";

/** Vilões ligados ao Conselho dos Vilões contra os quais Rick Prime pode aparecer (#930). */
export const RICK_PRIME_TAUNTS: Record<string, string> = {
  ains: "Rick Prime: 'Um esqueleto de RPG comandando portal? Toma essa bombinha, maguinho de papel!'",
  theFirstNightmare:
    "Rick Prime: 'O Primeiro Pesadelo? Eu já vi coisa pior no ralo da minha pia!'",
  theStrongestManUnderTheHeavens:
    "Rick Prime: 'O mais forte abaixo dos céus e não desvia de uma bombinha? Patético!'",
  theBlackKnight:
    "Rick Prime: 'Armadura pesada demais pra pensar, cavaleiro de lata? Fica paradinho aí!'",
  theChaosCreator:
    "Rick Prime: 'Criador do caos? Isso aí não chega nem num martes qualquer na minha garagem!'",
  theDevourerOfWorlds:
    "Rick Prime: 'Devorador de mundos preso por uma bombinha minha? Que vergonha pro conselho!'",
  theMasterPiece:
    "Rick Prime: 'Obra-prima? Tá mais pra rascunho mal feito! Aproveita o choque!'",
  untrackedMonster:
    "Rick Prime: 'Erro de sistema ambulante — deixa que eu congelo seu código com isso aqui!'",
  ouroboros:
    "Rick Prime: 'Cobra infinita, ego infinito... e caiu na armadilha igualzinho aos outros!'",
  evilMorty:
    "Rick Prime: 'Olha só o Morty metido a presidente! Segura esse presente aqui!'",
  baal: "Rick Prime: 'Demônio de salinha escura achando que é chefe do conselho? Tsc, amador!'",
  mahoraga:
    "Rick Prime: 'Adapta a essa bombinha dimensional aí, roda giratória!'",
  technoblade:
    "Rick Prime: 'Rei dos porcos no conselho? Calma aí, fica preso um segundo pro show!'",
};

export const RICK_PRIME_ASSIST_ROOT_MS = 4000;
export const RICK_PRIME_ASSIST_CHANCE = 0.25;

/**
 * Rick Prime ajuda o jogador contra vilões do conselho — mas NUNCA se o
 * jogador estiver usando o Babidi (#930).
 */
export function canRickPrimeAssist(
  npcType: string,
  playerCharacter: CharacterId,
): boolean {
  if (playerCharacter === "babidi") return false;
  return npcType in RICK_PRIME_TAUNTS;
}

export function getRickPrimeTaunt(npcType: string): string | null {
  return RICK_PRIME_TAUNTS[npcType] ?? null;
}
