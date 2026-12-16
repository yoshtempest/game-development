import { armorStats } from "./curves/curves";

/** HELMETS — itens de tier high (extraídos de `helmets.ts`). */
export const HELMETS_HIGH = [
  // ── Rank 6 · Superior ──
  {
    id: "helmet_elmo_paladino",
    name: "Elmo do Paladino",
    rank: 6,
    stats: armorStats("helmet", 6, "guardiao"),
    set: "paladino",
  },
  {
    id: "helmet_capacete_comandante",
    name: "Capacete de Comandante",
    rank: 6,
    stats: armorStats("helmet", 6, "robusto"),
  },
  {
    id: "helmet_mascara_espectral",
    name: "Máscara Espectral",
    rank: 6,
    stats: armorStats("helmet", 6, "agil"),
  },
  // ── Rank 7 · Elite ──
  {
    id: "helmet_elmo_negro",
    name: "Elmo Negro",
    rank: 7,
    stats: armorStats("helmet", 7, "guardiao"),
  },
  {
    id: "helmet_coroa_rei",
    name: "Coroa do Rei",
    rank: 7,
    stats: armorStats("helmet", 7, "robusto"),
    set: "rei",
  },
  {
    id: "helmet_visor_elite",
    name: "Visor de Elite",
    rank: 7,
    stats: armorStats("helmet", 7, "agil"),
  },
  // ── Rank 8 · Mítico ──
  {
    id: "helmet_elmo_obsidiana",
    name: "Elmo de Obsidiana",
    rank: 8,
    stats: armorStats("helmet", 8, "guardiao"),
    set: "obsidiana",
  },
  {
    id: "helmet_coroa_basilisco",
    name: "Coroa do Basilisco",
    rank: 8,
    stats: armorStats("helmet", 8, "robusto"),
  },
  {
    id: "helmet_mascara_quimera",
    name: "Máscara Quimera",
    rank: 8,
    stats: armorStats("helmet", 8, "agil"),
  },
  // ── Rank 9 · Lendário ──
  {
    id: "helmet_elmo_draconico",
    name: "Elmo Dracônico",
    rank: 9,
    stats: armorStats("helmet", 9, "guardiao"),
  },
  {
    id: "helmet_tapa_olho_surica",
    name: "Tapa olho de Surica",
    rank: 9,
    stats: armorStats("helmet", 9, "robusto"),
  },
  {
    id: "helmet_mascara_fenix",
    name: "Máscara do Fênix",
    rank: 9,
    stats: armorStats("helmet", 9, "agil"),
  },
] as const;
