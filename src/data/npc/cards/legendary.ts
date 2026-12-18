import { makeCard } from "./shared";
import type { NpcCard } from "./shared";

/** Cartas legendary separadas da tabela principal. */
export const legendaryCards: Record<string, NpcCard> = {
  baal: makeCard(
    "baal",
    "Carta de Baal",
    "legendary",
    "Deus do culto. Agora é carta no seu inventário. Humilhante.",
    "5000000001",
    {
      coins: 3000,
      hyperCoins: 30,
      stats: { resistance: 20, strength: 20, technique: 20 },
      characterUnlock: "baal",
    },
  ),
  madame: makeCard(
    "madame",
    "Carta de Madame",
    "legendary",
    "Aranha de caça. Caça você.",
    "5000000002",
    {
      coins: 3000,
      hyperCoins: 30,
      stats: { strength: 25, luck: 15 },
      characterUnlock: "madame",
    },
  ),
  yangKai: makeCard(
    "yangKai",
    "Carta de Yang Kai",
    "legendary",
    "Yang? Yin? Não. Só porrada.",
    "5000000003",
    {
      coins: 3000,
      hyperCoins: 30,
      stats: { resistance: 30, strength: 20 },
      characterUnlock: "yangKai",
    },
  ),
  dragonKing: makeCard(
    "dragonKing",
    "Carta de Rei Dragão",
    "legendary",
    "Rei dos dragões. E da sua coleção agora.",
    "5000000004",
    {
      coins: 3500,
      hyperCoins: 35,
      stats: { resistance: 25, strength: 25, armor: 10 },
      characterUnlock: "dragonKing",
    },
  ),
  technoblade: makeCard(
    "technoblade",
    "Carta de Technoblade",
    "legendary",
    "Technoblade never dies. Mas virou carta.",
    "5000000005",
    {
      coins: 3500,
      hyperCoins: 35,
      stats: { strength: 30, tenacity: 15 },
      characterUnlock: "technoblade",
    },
  ),
  trueVandinha: makeCard(
    "trueVandinha",
    "Carta de Verdadeira Vandinha",
    "legendary",
    "A real. A original. A que dói mais.",
    "5000000006",
    {
      coins: 4000,
      hyperCoins: 40,
      stats: { resistance: 30, strength: 25, technique: 25 },
      characterUnlock: "trueVandinha",
    },
  ),
};
