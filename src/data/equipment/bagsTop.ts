import { bagBonusSlots } from "./curves/curves";

/** BAGS — itens de tier top (extraídos de `bags.ts`). */
export const BAGS_TOP = [
  // ── Rank 0 · Transcendente ──
  {
    id: "bag_mochila_transcendente",
    name: "Mochila Transcendente",
    rank: 0,
    stats: {},
    bonusSlots: bagBonusSlots(0),
  },
  {
    id: "bag_bolsa_vazio",
    name: "Bolsa do Vazio",
    rank: 0,
    stats: {},
    bonusSlots: bagBonusSlots(0),
  },
  {
    id: "bag_mochila_astral",
    name: "Mochila Astral",
    rank: 0,
    stats: {},
    bonusSlots: bagBonusSlots(0),
  },
  // ── Rank EX · Divino ──
  {
    id: "bag_mochila_divina",
    name: "Mochila Divina",
    rank: "EX",
    stats: {},
    bonusSlots: bagBonusSlots("EX"),
  },
  {
    id: "bag_bolsa_serafica",
    name: "Bolsa Seráfica",
    rank: "EX",
    stats: {},
    bonusSlots: bagBonusSlots("EX"),
  },
  {
    id: "bag_mochila_paraiso",
    name: "Mochila do Paraíso",
    rank: "EX",
    stats: {},
    bonusSlots: bagBonusSlots("EX"),
  },
] as const;
