import { armorStats } from "./curves/curves";

/** CHESTPLATES — itens de tier top (extraídos de `chestplates.ts`). */
export const CHESTPLATES_TOP = [
  // ── Rank 0 · Transcendente ──
  {
    id: "chestplate_peitoral_transcendente",
    name: "Peitoral Transcendente",
    rank: 0,
    stats: armorStats("chestplate", 0, "guardiao"),
  },
  {
    id: "chestplate_armadura_astral",
    name: "Armadura Astral",
    rank: 0,
    stats: armorStats("chestplate", 0, "robusto"),
  },
  {
    id: "chestplate_camisa_dimensional",
    name: "Camisa Dimensional",
    rank: 0,
    stats: armorStats("chestplate", 0, "agil"),
  },
  // ── Rank EX · Divino ──
  {
    id: "chestplate_peitoral_divino",
    name: "Peitoral Divino",
    rank: "EX",
    stats: armorStats("chestplate", "EX", "guardiao"),
    set: "divino",
  },
  {
    id: "chestplate_placas_celestiais",
    name: "Placas Celestiais",
    rank: "EX",
    stats: armorStats("chestplate", "EX", "robusto"),
  },
  {
    id: "chestplate_cota_angelical",
    name: "Cota Angelical",
    rank: "EX",
    stats: armorStats("chestplate", "EX", "agil"),
  },
] as const;
