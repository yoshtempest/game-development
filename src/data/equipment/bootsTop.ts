import { armorStats } from "./curves/curves";

/** BOOTS — itens de tier top (extraídos de `boots.ts`). */
export const BOOTS_TOP = [
  // ── Rank 0 · Transcendente ──
  {
    id: "boots_botas_transcendentes",
    name: "Botas Transcendentes",
    rank: 0,
    stats: armorStats("boots", 0, "guardiao"),
  },
  {
    id: "boots_botas_astrais",
    name: "Botas Astrais",
    rank: 0,
    stats: armorStats("boots", 0, "robusto"),
  },
  {
    id: "boots_sapatos_dimensionais",
    name: "Sapatos Dimensionais",
    rank: 0,
    stats: armorStats("boots", 0, "agil"),
  },
  // ── Rank EX · Divino ──
  {
    id: "boots_botas_divinas",
    name: "Botas Divinas",
    rank: "EX",
    stats: armorStats("boots", "EX", "guardiao"),
  },
  {
    id: "boots_grevas_seraficas",
    name: "Grevas Seráficas",
    rank: "EX",
    stats: armorStats("boots", "EX", "robusto"),
  },
  {
    id: "boots_sapatos_nuvem",
    name: "Sapatos de Nuvem",
    rank: "EX",
    stats: armorStats("boots", "EX", "agil"),
  },
] as const;
