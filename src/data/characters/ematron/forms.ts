/** Estágios progressivos do Super Saiyajin do Ematron (#936). */
export const SSJ_STAGES = [
  { stage: 1, minLevel: 15, label: "SSJ1", name: "Super Saiyajin 1" },
  { stage: 2, minLevel: 30, label: "SSJ2", name: "Super Saiyajin 2" },
  { stage: 3, minLevel: 50, label: "SSJ3", name: "Super Saiyajin 3" },
  { stage: 4, minLevel: 70, label: "SSJ4", name: "Super Saiyajin 4" },
  { stage: 5, minLevel: 100, label: "UI", name: "Instinto Superior" },
] as const;

export type SsjStage = 0 | 1 | 2 | 3 | 4 | 5;

/** Super Saiyajin do Ematron (#247, #936): evolui 1 forma por ativação consumindo 100% do Ki. */
export const SsjConstants = {
  /** Trava curta para a transformação ser vista. */
  RELEASE_LOCK_MS: 600,
  /** Cooldown curto para impedir duplo clique acidental entre estágios. */
  COOLDOWN_MS: 1_500,
  KI_COST: 0.5,
  /** Cada forma aumenta todos os status do personagem em 1,5x. */
  STAT_MULTIPLIER: 1.5,
  /** Teto de velocidade para manter controle jogável nos estágios altos. */
  MAX_SPEED: 3,
} as const;

/** Kaioken do Ematron (#247, #937): liga e desliga à vontade, trocando defesa por dano. */
export const KaiokenConstants = {
  DAMAGE: 2,
  ARMOR: 0.5,
  /** Só evita o toque duplo desligar no mesmo gesto. */
  TOGGLE_COOLDOWN_MS: 500,
} as const;
