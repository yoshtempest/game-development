import { COIN_REWARDS } from "@/data/battle/drops";
import { ITEMS } from "@/data/items";
import { isDroppable } from "@/data/items/droppable";
import { NPC_CARDS, getCardNpcType } from "@/data/npc/cards";
import { isBaitId } from "@/data/professions/baits";
import { BAIT_PRICES } from "@/data/shops/baits";
import { getResourceValue } from "@/gameRules/mercantile/mercantile";

/** Carta cai em 1% das vitórias: vale dez lutas contra o mesmo inimigo. */
const CARD_WINS_VALUE = 10;

/**
 * Quanto a loja de Bocaina paga por uma unidade, em kwanzas (issue #144).
 * `null` = não compra: moeda e item de história (chave, mapa, teleporte).
 *
 * Paga metade do valor do Mercantil. Isca sai do preço do Jax:
 * comprar para revender não pode dar lucro.
 */
export function getSellPrice(id: ItemId): number | null {
  if (!ITEMS[id] || !isDroppable(id)) return null;
  if (id === "kwanzas" || id === "hypercoin") return null;

  if (isBaitId(id)) return Math.floor(BAIT_PRICES[id] / 2);

  const cardNpc = getCardNpcType(id);
  if (cardNpc) {
    const npcClass = NPC_CARDS[cardNpc]?.npcClass ?? "common";
    const reward = COIN_REWARDS[npcClass] ?? COIN_REWARDS.legendary ?? 0;
    return reward * CARD_WINS_VALUE;
  }

  return Math.max(1, Math.floor(getResourceValue(id, 1) / 2));
}
