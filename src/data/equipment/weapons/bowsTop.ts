import { bowStats } from "@/data/equipment/curves/curves";

/** BOWS — itens de tier top (extraídos de `bows.ts`). */
export const BOWS_TOP = [
  // ── Rank 0 · Transcendente ──
  {
    id: "weapon_arco_transcendente",
    name: "Arco Transcendente",
    rank: 0,
    stats: bowStats(0, "longo"),
  },
  {
    id: "weapon_besta_vazio",
    name: "Besta do Vazio",
    rank: 0,
    stats: bowStats(0, "pontaria"),
  },
  {
    id: "weapon_arco_astral",
    name: "Arco Astral",
    rank: 0,
    stats: bowStats(0, "perfurante"),
  },
  // ── Rank EX · Divino ──
  {
    id: "weapon_arco_divino",
    name: "Arco Divino",
    rank: "EX",
    stats: bowStats("EX", "longo"),
  },
  {
    id: "weapon_besta_deuses",
    name: "Besta dos Deuses",
    rank: "EX",
    stats: bowStats("EX", "pontaria"),
  },
  {
    id: "weapon_arco_angelical",
    name: "Arco Angelical",
    rank: "EX",
    stats: bowStats("EX", "perfurante"),
  },
] as const;
