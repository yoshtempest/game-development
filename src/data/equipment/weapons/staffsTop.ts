import { staffStats } from "@/data/equipment/curves/curves";

/** STAFFS — itens de tier top (extraídos de `staffs.ts`). */
export const STAFFS_TOP = [
  // ── Rank 0 · Transcendente ──
  {
    id: "weapon_cajado_transcendente",
    name: "Cajado Transcendente",
    rank: 0,
    stats: staffStats(0, "runico"),
  },
  {
    id: "weapon_cetro_vazio",
    name: "Cetro do Vazio",
    rank: 0,
    stats: staffStats(0, "real"),
  },
  {
    id: "weapon_varinha_astral",
    name: "Varinha Astral",
    rank: 0,
    stats: staffStats(0, "ancestral"),
  },
  // ── Rank EX · Divino ──
  {
    id: "weapon_cajado_divino",
    name: "Cajado Divino",
    rank: "EX",
    stats: staffStats("EX", "runico"),
  },
  {
    id: "weapon_cetro_deuses",
    name: "Cetro dos Deuses",
    rank: "EX",
    stats: staffStats("EX", "real"),
  },
  {
    id: "weapon_varinha_arcanjos",
    name: "Varinha dos Arcanjos",
    rank: "EX",
    stats: staffStats("EX", "ancestral"),
  },
] as const;
