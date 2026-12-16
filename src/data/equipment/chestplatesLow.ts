import { armorStats } from "./curves/curves";

/** CHESTPLATES — itens de tier low (extraídos de `chestplates.ts`). */
export const CHESTPLATES_LOW = [
  // ── Rank 1 · Mequetrefe ──
  {
    id: "chestplate_colete_couro",
    name: "Colete de Couro",
    rank: 1,
    stats: armorStats("chestplate", 1, "guardiao"),
  },
  {
    id: "chestplate_regata_baiano",
    name: "Regata do Baiano",
    rank: 1,
    stats: armorStats("chestplate", 1, "robusto"),
  },
  {
    id: "chestplate_tunica_aprendiz",
    name: "Túnica do Aprendiz",
    rank: 1,
    stats: armorStats("chestplate", 1, "agil"),
    set: "aprendiz",
  },
  // ── Rank 2 · Capenga ──
  {
    id: "chestplate_placas_lata",
    name: "Placas de Lata",
    rank: 2,
    stats: armorStats("chestplate", 2, "guardiao"),
  },
  {
    id: "chestplate_colete_lona",
    name: "Colete de Lona",
    rank: 2,
    stats: armorStats("chestplate", 2, "robusto"),
  },
  {
    id: "chestplate_colete_mercenario",
    name: "Colete do Mercenário",
    rank: 2,
    stats: armorStats("chestplate", 2, "agil"),
  },
  // ── Rank 3 · Básico ──
  {
    id: "chestplate_armadura_aco",
    name: "Armadura de Aço",
    rank: 3,
    stats: armorStats("chestplate", 3, "guardiao"),
  },
  {
    id: "chestplate_peitoral_couro",
    name: "Peitoral de Couro",
    rank: 3,
    stats: armorStats("chestplate", 3, "robusto"),
    set: "sentinela",
  },
  {
    id: "chestplate_colete_escamas",
    name: "Colete de Escamas",
    rank: 3,
    stats: armorStats("chestplate", 3, "agil"),
  },
  // ── Rank 4 · Modesto ──
  {
    id: "chestplate_peitoral_cruzado",
    name: "Peitoral do Cruzado",
    rank: 4,
    stats: armorStats("chestplate", 4, "guardiao"),
    set: "cruzado",
  },
  {
    id: "chestplate_cota_malha",
    name: "Cota de Malha",
    rank: 4,
    stats: armorStats("chestplate", 4, "robusto"),
  },
  {
    id: "chestplate_cota_leve",
    name: "Cota Leve",
    rank: 4,
    stats: armorStats("chestplate", 4, "agil"),
  },
  // ── Rank 5 · Excepcional ──
  {
    id: "chestplate_peitoral_reforcado",
    name: "Peitoral Reforçado",
    rank: 5,
    stats: armorStats("chestplate", 5, "guardiao"),
    set: "reforcado",
  },
  {
    id: "chestplate_placas_batalha",
    name: "Placas de Batalha",
    rank: 5,
    stats: armorStats("chestplate", 5, "robusto"),
  },
  {
    id: "chestplate_colete_trovao",
    name: "Colete da Tempestade",
    rank: 5,
    stats: armorStats("chestplate", 5, "agil"),
  },
] as const;
