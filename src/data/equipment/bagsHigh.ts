import { bagBonusSlots } from "./curves/curves";

/** BAGS — itens de tier high (extraídos de `bags.ts`). */
export const BAGS_HIGH = [
  // ── Rank 6 · Superior ──
  {
    id: "bag_mochila_cavalheiro",
    name: "Mochila do Cavalheiro",
    rank: 6,
    stats: {},
    bonusSlots: bagBonusSlots(6),
  },
  {
    id: "bag_bolsa_seda",
    name: "Bolsa de Seda",
    rank: 6,
    stats: {},
    bonusSlots: bagBonusSlots(6),
  },
  {
    id: "bag_mochila_prata",
    name: "Mochila de Prata",
    rank: 6,
    stats: {},
    bonusSlots: bagBonusSlots(6),
  },
  // ── Rank 7 · Elite ──
  {
    id: "bag_mochila_rei",
    name: "Mochila do Rei",
    rank: 7,
    stats: {},
    bonusSlots: bagBonusSlots(7),
  },
  {
    id: "bag_bolsa_comandante",
    name: "Bolsa do Comandante",
    rank: 7,
    stats: {},
    bonusSlots: bagBonusSlots(7),
  },
  {
    id: "bag_mochila_oficial",
    name: "Mochila do Oficial",
    rank: 7,
    stats: {},
    bonusSlots: bagBonusSlots(7),
  },
  // ── Rank 8 · Mítico ──
  {
    id: "bag_mochila_sombria",
    name: "Mochila Sombria",
    rank: 8,
    stats: {},
    bonusSlots: bagBonusSlots(8),
  },
  {
    id: "bag_bolsa_obsidiana",
    name: "Bolsa de Obsidiana",
    rank: 8,
    stats: {},
    bonusSlots: bagBonusSlots(8),
  },
  {
    id: "bag_mochila_mitica",
    name: "Mochila Mítica",
    rank: 8,
    stats: {},
    bonusSlots: bagBonusSlots(8),
  },
  // ── Rank 9 · Lendário ──
  {
    id: "bag_distorce_espaco",
    name: "Distorce Espaço-Tempo",
    rank: 9,
    stats: {},
    bonusSlots: bagBonusSlots(9),
  },
  {
    id: "bag_mochila_dimensional",
    name: "Mochila Dimensional",
    rank: 9,
    stats: {},
    bonusSlots: bagBonusSlots(9),
  },
  {
    id: "bag_mochila_estelar",
    name: "Mochila Estelar",
    rank: 9,
    stats: {},
    bonusSlots: bagBonusSlots(9),
  },
] as const;
