import { makeCard } from "./shared";
import type { NpcCard } from "./shared";

/** Cartas epic separadas da tabela principal. */
export const epicCards: Record<string, NpcCard> = {
  vandinhaFragment: makeCard(
    "vandinhaFragment",
    "Carta de Fragmento de Vandinha",
    "epic",
    "Só um pedaço e já é mais forte que você.",
    "3000000001",
    {
      coins: 500,
      hyperCoins: 5,
      stats: { resistance: 5, strength: 5, technique: 5 },
    },
  ),
  srGuaxinim: makeCard(
    "srGuaxinim",
    "Carta de Sr. Guaxinim",
    "epic",
    "Guaxinim com coroa. Elegante. Mortal. Com fome de lixo.",
    "3000000002",
    { coins: 500, hyperCoins: 5, stats: { luck: 8, tenacity: 4 } },
  ),
  duque: makeCard(
    "duque",
    "Carta de Cachorro de Natsuki",
    "epic",
    "O cachorro do Natsuki. Ele morde. Muito.",
    "3000000003",
    { coins: 500, hyperCoins: 5, stats: { strength: 8, resistance: 4 } },
  ),
  baiano: makeCard(
    "baiano",
    "Carta de Baiano",
    "epic",
    "Não é baiano de praia. É baiano de porrada.",
    "3000000004",
    {
      coins: 500,
      hyperCoins: 5,
      stats: { resistance: 6, strength: 6, armor: 4 },
    },
  ),
  elitCrocodile: makeCard(
    "elitCrocodile",
    "Carta de Crocodilo de Elite",
    "epic",
    "Crocodilo com diploma. Mais perigoso que um sem.",
    "3000000005",
    {
      coins: 600,
      hyperCoins: 6,
      stats: { strength: 7, tenacity: 3, armor: 6 },
    },
  ),
};
