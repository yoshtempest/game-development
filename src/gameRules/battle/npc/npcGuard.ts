import type { NpcTrait } from "@/utils/types/npc/npc";

/**
 * Regras de NPC que mexem em quanto do golpe entra na vida dele: aparo, esquiva,
 * fúria e o ovo do Rei Piu. Ficam no `setNpcHP` do `useSystem`, por onde passa
 * todo dano do jogador, e valem depois da armadura e do elemento.
 */

/** A Obra-prima apara tudo; só entre um aparo e outro ela fica aberta. */
export const MASTER_PIECE_PARRY_MS = 1000;
/** O Homem mais forte: quase nada o acerta, e o que acerta mal dói. */
const STRONGEST_DODGE_CHANCE = 0.8;
const STRONGEST_DAMAGE_TAKEN = 0.001;
/** Defesa dobrada: metade do dano. */
const DOUBLE_DEFENSE = 0.5;

/** Vida fixa, fora da tabela de nível × classe. */
const FIXED_NPC_HP: Partial<Record<string, number>> = {
  theStrongestManUnderTheHeavens: 100,
};

export function getFixedNpcHp(npcType: string): number | undefined {
  return FIXED_NPC_HP[npcType];
}

export type NpcGuardHit = {
  /** Fração do golpe que entra. */
  taken: number;
  /** Texto que sobe no lugar do dano quando nada entra. */
  reaction?: "parry" | "miss" | "blocked";
};

export function guardNpcHit(params: {
  npcType: string;
  trait: NpcTrait | undefined;
  isEgg: boolean;
  /** Instante do último aparo da Obra-prima. */
  lastParryAt: number;
  now: number;
  random: () => number;
}): NpcGuardHit {
  const { npcType, trait, isEgg, lastParryAt, now, random } = params;
  if (trait === "untouchable") return { taken: 0, reaction: "blocked" };
  if (npcType === "theMasterPiece") {
    return now - lastParryAt >= MASTER_PIECE_PARRY_MS
      ? { taken: 0, reaction: "parry" }
      : { taken: 1 };
  }
  if (npcType === "theStrongestManUnderTheHeavens") {
    return random() < STRONGEST_DODGE_CHANCE
      ? { taken: 0, reaction: "miss" }
      : { taken: STRONGEST_DAMAGE_TAKEN };
  }
  return { taken: isEgg || trait === "frenzy" ? DOUBLE_DEFENSE : 1 };
}

// ── Ovo do Rei Piu (#693) ───────────────────────────────────────────────────

/** Descende da fênix: ao cair vira ovo, uma vez por batalha. */
export function hasPhoenixEgg(npcType: string, isAlfa: boolean): boolean {
  return isAlfa && npcType === "piupiu";
}

export const PHOENIX_EGG_MS = 5000;
export const PHOENIX_EGG_HP_RATIO = 0.1;
export const PHOENIX_REBIRTH_HP_RATIO = 0.5;
