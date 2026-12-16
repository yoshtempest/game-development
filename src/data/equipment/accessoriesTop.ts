import { accessoryStats } from "./curves/curves";

/** ACCESSORIES — itens de tier top (extraídos de `accessories.ts`). */
export const ACCESSORIES_TOP = [
  // ── Rank 0 · Transcendente ──
  {
    id: "accessory_anel_transcendente",
    name: "Anel Transcendente",
    rank: 0,
    stats: accessoryStats(0, "guerreiro"),
    set: "transcendente",
  },
  {
    id: "accessory_pingente_astral",
    name: "Pingente Astral",
    rank: 0,
    stats: accessoryStats(0, "arcano"),
  },
  {
    id: "accessory_amuleto_vazio",
    name: "Amuleto do Vazio",
    rank: 0,
    stats: accessoryStats(0, "nomade"),
  },
  // ── Rank EX · Divino ──
  {
    id: "accessory_anel_divino",
    name: "Anel Divino",
    rank: "EX",
    stats: accessoryStats("EX", "guerreiro"),
  },
  {
    id: "accessory_pingente_serafico",
    name: "Pingente Seráfico",
    rank: "EX",
    stats: accessoryStats("EX", "arcano"),
  },
  {
    id: "accessory_amuleto_paraiso",
    name: "Amuleto do Paraíso",
    rank: "EX",
    stats: accessoryStats("EX", "nomade"),
  },
] as const;
