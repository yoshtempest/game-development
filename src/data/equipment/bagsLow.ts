import { bagBonusSlots } from "./curves/curves";

/** BAGS — itens de tier low (extraídos de `bags.ts`). */
export const BAGS_LOW = [
  // ── Rank 1 · Mequetrefe ──
  {
    id: "bag_bolsa_pano",
    name: "Bolsa de Pano",
    rank: 1,
    stats: {},
    bonusSlots: bagBonusSlots(1),
  },
  {
    id: "bag_bolsa_sisal",
    name: "Bolsa de Sisal",
    rank: 1,
    stats: {},
    bonusSlots: bagBonusSlots(1),
  },
  {
    id: "bag_mochila_trapos",
    name: "Mochila de Trapos",
    rank: 1,
    stats: {},
    bonusSlots: bagBonusSlots(1),
  },
  // ── Rank 2 · Capenga ──
  {
    id: "bag_mochila_lona",
    name: "Mochila de Lona",
    rank: 2,
    stats: {},
    bonusSlots: bagBonusSlots(2),
  },
  {
    id: "bag_bolsa_rachada",
    name: "Bolsa Rachada",
    rank: 2,
    stats: {},
    bonusSlots: bagBonusSlots(2),
  },
  {
    id: "bag_sacola_capenga",
    name: "Sacola Capenga",
    rank: 2,
    stats: {},
    bonusSlots: bagBonusSlots(2),
  },
  // ── Rank 3 · Básico ──
  {
    id: "bag_mochila_couro",
    name: "Mochila de Couro",
    rank: 3,
    stats: {},
    bonusSlots: bagBonusSlots(3),
  },
  {
    id: "bag_bolsa_fibra",
    name: "Bolsa de Fibra",
    rank: 3,
    stats: {},
    bonusSlots: bagBonusSlots(3),
  },
  {
    id: "bag_mochila_viajante",
    name: "Mochila do Viajante",
    rank: 3,
    stats: {},
    bonusSlots: bagBonusSlots(3),
  },
  // ── Rank 4 · Modesto ──
  {
    id: "bag_mochila_nylon",
    name: "Mochila de Nylon",
    rank: 4,
    stats: {},
    bonusSlots: bagBonusSlots(4),
  },
  {
    id: "bag_bolsa_couro_cru",
    name: "Bolsa de Couro Cru",
    rank: 4,
    stats: {},
    bonusSlots: bagBonusSlots(4),
  },
  {
    id: "bag_alforje_cavalo",
    name: "Alforje de Cavalo",
    rank: 4,
    stats: {},
    bonusSlots: bagBonusSlots(4),
  },
  // ── Rank 5 · Excepcional ──
  {
    id: "bag_mochila_reforcada",
    name: "Mochila Reforçada",
    rank: 5,
    stats: {},
    bonusSlots: bagBonusSlots(5),
  },
  {
    id: "bag_mochila_nobre",
    name: "Mochila de Couro Nobre",
    rank: 5,
    stats: {},
    bonusSlots: bagBonusSlots(5),
  },
  {
    id: "bag_mochila_expedicao",
    name: "Mochila Expedicionária",
    rank: 5,
    stats: {},
    bonusSlots: bagBonusSlots(5),
  },
] as const;
