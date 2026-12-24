import { COIN_REWARDS } from "@/data/battle/drops";
import { NPC_CARDS, type NpcCard } from "@/data/npc/cards";
import type {
  EquipmentStats,
  EquippedItemInfo,
} from "@/utils/types/player/equipment";
import { getEffectiveStats } from "@/gameRules/battle/equipment/enhance";

/**
 * Fração dos pontos da carta que passam para a peça (issue #56). A carta vai
 * até 30 e a melhor arma dá 7 de força: inteira, ela valeria mais que o
 * equipamento.
 */
const CARD_ENCHANT_SCALE = 0.1;

/** Stats que a carta soma à peça. Resistência entra como armadura. */
export function getCardEnchantStats(
  card: NpcCard,
): Partial<Record<keyof EquipmentStats, number>> {
  const stats = card.reward.stats;
  if (!stats) return {};
  const scale = (value: number | undefined) =>
    Math.ceil((value ?? 0) * CARD_ENCHANT_SCALE);
  const all = {
    strength: scale(stats.strength),
    technique: scale(stats.technique),
    spirit: scale(stats.spirit),
    tenacity: scale(stats.tenacity),
    luck: scale(stats.luck),
    armor: scale((stats.resistance ?? 0) + (stats.armor ?? 0)),
  };
  return Object.fromEntries(
    Object.entries(all).filter(([, value]) => value > 0),
  );
}

/** Preço do encantamento: cinco lutas contra o dono da carta. */
export function getCardEnchantPrice(card: NpcCard): number {
  return (COIN_REWARDS[card.npcClass] ?? COIN_REWARDS.legendary ?? 0) * 5;
}

/** Stats finais da peça equipada: base, aprimoramento e carta. */
export function getEquippedItemStats(info: EquippedItemInfo): EquipmentStats {
  const stats = getEffectiveStats(info.id, info.enhance);
  const card = info.card ? NPC_CARDS[info.card] : undefined;
  if (!card) return stats;
  const total = { ...stats };
  for (const [key, value] of Object.entries(getCardEnchantStats(card))) {
    const stat = key as keyof EquipmentStats;
    total[stat] = (total[stat] ?? 0) + value;
  }
  return total;
}
