import { bladeStats } from "@/data/equipment/curves/curves";

/** BLADES — itens de tier top (extraídos de `blades.ts`). */
export const BLADES_TOP = [
  // ── Rank 0 · Transcendente ──
  {
    id: "weapon_lamina_transcendente",
    name: "Lâmina Transcendente",
    rank: 0,
    stats: bladeStats(0, "aco"),
    set: "transcendente",
  },
  {
    id: "weapon_machado_abismo",
    name: "Machado do Abismo",
    rank: 0,
    stats: bladeStats(0, "sangue"),
  },
  {
    id: "weapon_lamina_vazio",
    name: "Lâmina do Vazio",
    rank: 0,
    stats: bladeStats(0, "cortante"),
  },
  // ── Rank EX · Divino ──
  {
    id: "weapon_lamina_divina",
    name: "Lâmina Divina",
    rank: "EX",
    stats: bladeStats("EX", "aco"),
  },
  {
    id: "weapon_foice_deuses",
    name: "Foice dos Deuses",
    rank: "EX",
    stats: bladeStats("EX", "sangue"),
  },
  {
    id: "weapon_lamina_juizo",
    name: "Lâmina do Juízo",
    rank: "EX",
    stats: bladeStats("EX", "cortante"),
  },
] as const;
