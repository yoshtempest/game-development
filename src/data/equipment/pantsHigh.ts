import { armorStats } from "./curves/curves";

/** PANTS — itens de tier high (extraídos de `pants.ts`). */
export const PANTS_HIGH = [
  // ── Rank 6 · Superior ──
  {
    id: "pants_grevas_prata",
    name: "Grevas de Prata",
    rank: 6,
    stats: armorStats("pants", 6, "guardiao"),
  },
  {
    id: "pants_calcas_jade",
    name: "Calças de Jade",
    rank: 6,
    stats: armorStats("pants", 6, "robusto"),
  },
  {
    id: "pants_calcas_lobo",
    name: "Calças do Lobo",
    rank: 6,
    stats: armorStats("pants", 6, "agil"),
  },
  // ── Rank 7 · Elite ──
  {
    id: "pants_grevas_negras",
    name: "Grevas Negras",
    rank: 7,
    stats: armorStats("pants", 7, "guardiao"),
  },
  {
    id: "pants_calca_rei",
    name: "Calça do Rei",
    rank: 7,
    stats: armorStats("pants", 7, "robusto"),
    set: "rei",
  },
  {
    id: "pants_calcas_batedor",
    name: "Calças do Batedor",
    rank: 7,
    stats: armorStats("pants", 7, "agil"),
  },
  // ── Rank 8 · Mítico ──
  {
    id: "pants_grevas_obsidiana",
    name: "Grevas de Obsidiana",
    rank: 8,
    stats: armorStats("pants", 8, "guardiao"),
  },
  {
    id: "pants_calcas_hidra",
    name: "Calças da Hidra",
    rank: 8,
    stats: armorStats("pants", 8, "robusto"),
  },
  {
    id: "pants_calcas_etereas",
    name: "Calças Etéreas",
    rank: 8,
    stats: armorStats("pants", 8, "agil"),
  },
  // ── Rank 9 · Lendário ──
  {
    id: "pants_calcas_lendarias",
    name: "Calças Lendárias",
    rank: 9,
    stats: armorStats("pants", 9, "guardiao"),
    set: "lendario",
  },
  {
    id: "pants_calcas_tita",
    name: "Calças de Titã",
    rank: 9,
    stats: armorStats("pants", 9, "robusto"),
  },
  {
    id: "pants_grevas_falcao",
    name: "Grevas do Falcão",
    rank: 9,
    stats: armorStats("pants", 9, "agil"),
  },
] as const;
