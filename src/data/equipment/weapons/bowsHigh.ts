import { bowStats } from "@/data/equipment/curves/curves";

/** BOWS — itens de tier high (extraídos de `bows.ts`). */
export const BOWS_HIGH = [
  // ── Rank 6 · Superior ──
  {
    id: "weapon_arco_prata",
    name: "Arco de Prata",
    rank: 6,
    stats: bowStats(6, "longo"),
  },
  {
    id: "weapon_besta_mithril",
    name: "Besta de Mithril",
    rank: 6,
    stats: bowStats(6, "pontaria"),
  },
  {
    id: "weapon_arco_lobo",
    name: "Arco do Lobo",
    rank: 6,
    stats: bowStats(6, "perfurante"),
  },
  // ── Rank 7 · Elite ──
  {
    id: "weapon_arco_ceremonial",
    name: "Arco Cerimonial",
    rank: 7,
    stats: bowStats(7, "longo"),
  },
  {
    id: "weapon_arco_negro",
    name: "Arco Negro",
    rank: 7,
    stats: bowStats(7, "pontaria"),
  },
  {
    id: "weapon_arco_perfurante",
    name: "Arco do Caçador de Reis",
    rank: 7,
    stats: bowStats(7, "perfurante"),
  },
  // ── Rank 8 · Mítico ──
  {
    id: "weapon_arco_grifo",
    name: "Arco do Grifo",
    rank: 8,
    stats: bowStats(8, "longo"),
  },
  {
    id: "weapon_besta_obsidiana",
    name: "Besta de Obsidiana",
    rank: 8,
    stats: bowStats(8, "pontaria"),
  },
  {
    id: "weapon_besta_mitica",
    name: "Besta Mítica",
    rank: 8,
    stats: bowStats(8, "perfurante"),
  },
  // ── Rank 9 · Lendário ──
  {
    id: "weapon_arco_lendario",
    name: "Arco Lendário",
    rank: 9,
    stats: bowStats(9, "longo"),
  },
  {
    id: "weapon_arco_celestial",
    name: "Arco Celestial",
    rank: 9,
    stats: bowStats(9, "pontaria"),
  },
  {
    id: "weapon_besta_dragao",
    name: "Besta do Dragão",
    rank: 9,
    stats: bowStats(9, "perfurante"),
  },
] as const;
