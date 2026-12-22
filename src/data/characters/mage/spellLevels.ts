/** Tempo de batalha para a magia subir um nível: 15s até o máximo (#723). */
export const SPELL_LEVEL_MS = 5000;
export const MAX_SPELL_LEVEL = 3;

export type SpellLevel = 1 | 2 | 3;

export type SpellLevelStats = {
  damage: number;
  /** Tamanho, alcance do efeito e duração. */
  size: number;
  cost: number;
  /** Somado à chance de aplicar a propriedade do elemento. */
  statusBonus: number;
};

/**
 * Força da magia por nível de carga. Decisão para revisar: a issue diz que
 * tudo cresce com o nível, mas só dá números para o Míssil Arcano.
 */
export const SPELL_LEVELS: Record<SpellLevel, SpellLevelStats> = {
  1: { damage: 1, size: 1, cost: 1, statusBonus: 0 },
  2: { damage: 1.5, size: 1.25, cost: 1.5, statusBonus: 0.15 },
  3: { damage: 2.25, size: 1.6, cost: 2, statusBonus: 0.3 },
};
