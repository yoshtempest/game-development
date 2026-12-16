import { armorStats } from "./curves/curves";

/** HELMETS — itens de tier top (extraídos de `helmets.ts`). */
export const HELMETS_TOP = [
  // ── Rank 0 · Transcendente ──
  {
    id: "helmet_elmo_transcendente",
    name: "Elmo Transcendente",
    rank: 0,
    stats: armorStats("helmet", 0, "guardiao"),
  },
  {
    id: "helmet_coroa_astral",
    name: "Coroa Astral",
    rank: 0,
    stats: armorStats("helmet", 0, "robusto"),
  },
  {
    id: "helmet_mascara_dimensional",
    name: "Máscara Dimensional",
    rank: 0,
    stats: armorStats("helmet", 0, "agil"),
  },
  // ── Rank EX · Divino ──
  {
    id: "helmet_capacete_serafico",
    name: "Capacete Seráfico",
    rank: "EX",
    stats: armorStats("helmet", "EX", "guardiao"),
  },
  {
    id: "helmet_coroa_divina",
    name: "Coroa Divina",
    rank: "EX",
    stats: armorStats("helmet", "EX", "robusto"),
  },
  {
    id: "helmet_halo_luz",
    name: "Halo de Luz",
    rank: "EX",
    stats: armorStats("helmet", "EX", "agil"),
  },
] as const;
