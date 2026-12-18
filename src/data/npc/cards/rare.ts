import { makeCard } from "./shared";
import type { NpcCard } from "./shared";

/** Cartas rare separadas da tabela principal. */
export const rareCards: Record<string, NpcCard> = {
  piupiu: makeCard(
    "piupiu",
    "Carta de Pinto",
    "rare",
    "Piu piu? Mais como... au au.",
    "2000000001",
    { coins: 200, hyperCoins: 1, stats: { strength: 3, luck: 2 } },
  ),
  jhowsimar: makeCard(
    "jhowsimar",
    "Carta de Jhowsimar",
    "rare",
    "O vigia mais assustador que já existiu. Menos que o porteiro da federal.",
    "2000000002",
    { coins: 200, hyperCoins: 1, stats: { resistance: 4, armor: 2 } },
  ),
  goat: makeCard(
    "goat",
    "Carta de Bode",
    "rare",
    "GOAT significa Greatest Of All Time. Mas ele era o pior.",
    "2000000003",
    { coins: 200, hyperCoins: 1, stats: { strength: 4, tenacity: 2 } },
  ),
  fischer: makeCard(
    "fischer",
    "Carta de Fischer",
    "rare",
    "Fischer Price? Não. Fischer Dor.",
    "2000000004",
    { coins: 200, hyperCoins: 1, stats: { technique: 4, luck: 2 } },
  ),
  crocodile: makeCard(
    "crocodile",
    "Carta de Crocodilo",
    "rare",
    "Crocodilo de bote? Não. Crocodilo de bote quente.",
    "2000000005",
    {
      coins: 250,
      hyperCoins: 2,
      stats: { strength: 3, resistance: 3, armor: 2 },
    },
  ),
};
