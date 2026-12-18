import type { NpcCard } from "./cards/shared";
import { commonCards } from "./cards/common";
import { rareCards } from "./cards/rare";
import { epicCards } from "./cards/epic";
import { bossCards } from "./cards/boss";
import { legendaryCards } from "./cards/legendary";

export type { NpcCard, CardReward, CardStatReward } from "./cards/shared";
export { CARD_CHANCE, rollCardDrop, getCardNpcType } from "./cards/cardActions";

/**
 * Tabela única de cartas. Os dados foram divididos por raridade em arquivos
 * irmãos e remontados aqui para não mudar nenhum ponto de consulta.
 */
export const NPC_CARDS: Record<string, NpcCard> = {
  ...commonCards,
  ...rareCards,
  ...epicCards,
  ...bossCards,
  ...legendaryCards,
};
