import { armorStats } from "./curves/curves";

/** CHESTPLATES — itens de tier high (extraídos de `chestplates.ts`). */
export const CHESTPLATES_HIGH = [
  // ── Rank 6 · Superior ──
  {
    id: "chestplate_cota_prata",
    name: "Cota de Prata",
    rank: 6,
    stats: armorStats("chestplate", 6, "guardiao"),
  },
  {
    id: "chestplate_placas_jade",
    name: "Placas de Jade",
    rank: 6,
    stats: armorStats("chestplate", 6, "robusto"),
  },
  {
    id: "chestplate_colete_lobo",
    name: "Colete do Lobo",
    rank: 6,
    stats: armorStats("chestplate", 6, "agil"),
  },
  // ── Rank 7 · Elite ──
  {
    id: "chestplate_camisa_insider",
    name: "Camisa da Insider",
    rank: 7,
    stats: armorStats("chestplate", 7, "guardiao"),
  },
  {
    id: "chestplate_placas_comandante",
    name: "Placas do Comandante",
    rank: 7,
    stats: armorStats("chestplate", 7, "robusto"),
  },
  {
    id: "chestplate_camisa_fantasma",
    name: "Camisa Fantasma",
    rank: 7,
    stats: armorStats("chestplate", 7, "agil"),
  },
  // ── Rank 8 · Mítico ──
  {
    id: "chestplate_peitoral_obsidiana",
    name: "Peitoral de Obsidiana",
    rank: 8,
    stats: armorStats("chestplate", 8, "guardiao"),
    set: "obsidiana",
  },
  {
    id: "chestplate_placas_grifo",
    name: "Placas do Grifo",
    rank: 8,
    stats: armorStats("chestplate", 8, "robusto"),
  },
  {
    id: "chestplate_colete_manticora",
    name: "Colete da Manticora",
    rank: 8,
    stats: armorStats("chestplate", 8, "agil"),
  },
  // ── Rank 9 · Lendário ──
  {
    id: "chestplate_armadura_lendaria",
    name: "Armadura Lendária",
    rank: 9,
    stats: armorStats("chestplate", 9, "guardiao"),
    set: "lendario",
  },
  {
    id: "chestplate_armadura_dragao",
    name: "Armadura do Dragão",
    rank: 9,
    stats: armorStats("chestplate", 9, "robusto"),
  },
  {
    id: "chestplate_placas_colosso",
    name: "Placas do Colosso",
    rank: 9,
    stats: armorStats("chestplate", 9, "agil"),
  },
] as const;
