import type {
  CharacterProgress,
  CharacterStats,
} from "@/data/characters/defaultProgress";
import { LEVEL_UP_STATS, STATS } from "@/data/player/statList";

type StatKey = keyof Omit<CharacterStats, "points">;

/** O que o lago do Pântano Tóxico soma a cada status. */
export const PURIFICATION_BONUS = 50;

/** Valor sem nenhum ponto gasto: o do nível, mais a purificação. */
function getBaseStat(char: CharacterProgress, stat: StatKey): number {
  const isAutomatic = (LEVEL_UP_STATS as readonly StatKey[]).includes(stat);
  return 1 + (isAutomatic ? char.level - 1 : 0) + (char.statBonus ?? 0);
}

/**
 * Pontos gastos, lidos do próprio status: nada no save diz onde cada um foi
 * parar. `tenacity` fica de fora porque sobe de graça com a Resistência.
 */
export function getInvestedPoints(char: CharacterProgress): number {
  return STATS.reduce(
    (total, stat) =>
      total + Math.max(0, char.stats[stat] - getBaseStat(char, stat)),
    0,
  );
}

/**
 * Devolve todo ponto gasto. Status abaixo da base (save de regra antiga) fica
 * como está: o reset nunca dá nem tira status de quem não gastou.
 */
export function refundStatPoints(char: CharacterProgress): CharacterProgress {
  const invested = getInvestedPoints(char);
  if (invested === 0) return char;
  const stats = { ...char.stats, points: char.stats.points + invested };
  for (const stat of [...STATS, "tenacity"] as const) {
    stats[stat] = Math.min(stats[stat], getBaseStat(char, stat));
  }
  return { ...char, stats };
}

/** Uma vez por personagem; o bônus não vira ponto no reset. */
export function purifyStats(char: CharacterProgress): CharacterProgress {
  if (char.statBonus) return char;
  const stats = { ...char.stats };
  for (const stat of [...STATS, "tenacity"] as const) {
    stats[stat] += PURIFICATION_BONUS;
  }
  return { ...char, stats, statBonus: PURIFICATION_BONUS };
}
