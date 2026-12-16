import { armorStats } from "./curves/curves";

/** BOOTS — itens de tier high (extraídos de `boots.ts`). */
export const BOOTS_HIGH = [
  // ── Rank 6 · Superior ──
  {
    id: "boots_botas_paladino",
    name: "Botas do Paladino",
    rank: 6,
    stats: armorStats("boots", 6, "guardiao"),
    set: "paladino",
  },
  {
    id: "boots_grevas_jade",
    name: "Grevas de Jade",
    rank: 6,
    stats: armorStats("boots", 6, "robusto"),
  },
  {
    id: "boots_botas_corvo",
    name: "Botas do Corvo",
    rank: 6,
    stats: armorStats("boots", 6, "agil"),
  },
  // ── Rank 7 · Elite ──
  {
    id: "boots_grevas_rei",
    name: "Grevas do Rei",
    rank: 7,
    stats: armorStats("boots", 7, "guardiao"),
    set: "rei",
  },
  {
    id: "boots_botas_comandante",
    name: "Botas do Comandante",
    rank: 7,
    stats: armorStats("boots", 7, "robusto"),
  },
  {
    id: "boots_botas_explorador",
    name: "Botas do Explorador",
    rank: 7,
    stats: armorStats("boots", 7, "agil"),
  },
  // ── Rank 8 · Mítico ──
  {
    id: "boots_grevas_obsidiana",
    name: "Grevas de Obsidiana",
    rank: 8,
    stats: armorStats("boots", 8, "guardiao"),
  },
  {
    id: "boots_botas_grifo",
    name: "Botas do Grifo",
    rank: 8,
    stats: armorStats("boots", 8, "robusto"),
  },
  {
    id: "boots_botas_pegaso",
    name: "Botas do Pégaso",
    rank: 8,
    stats: armorStats("boots", 8, "agil"),
  },
  // ── Rank 9 · Lendário ──
  {
    id: "boots_botas_lendarias",
    name: "Botas Lendárias",
    rank: 9,
    stats: armorStats("boots", 9, "guardiao"),
    set: "lendario",
  },
  {
    id: "boots_botas_draconicas",
    name: "Botas Dracônicas",
    rank: 9,
    stats: armorStats("boots", 9, "robusto"),
  },
  {
    id: "boots_botas_relampago",
    name: "Botas do Relâmpago",
    rank: 9,
    stats: armorStats("boots", 9, "agil"),
  },
] as const;
