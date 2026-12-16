import { accessoryStats } from "./curves/curves";

/** ACCESSORIES — itens de tier high (extraídos de `accessories.ts`). */
export const ACCESSORIES_HIGH = [
  // ── Rank 6 · Superior ──
  {
    id: "accessory_anel_paladino",
    name: "Anel do Paladino",
    rank: 6,
    stats: accessoryStats(6, "guerreiro"),
    set: "paladino",
  },
  {
    id: "accessory_pingente_jade",
    name: "Pingente de Jade",
    rank: 6,
    stats: accessoryStats(6, "arcano"),
  },
  {
    id: "accessory_colar_prata",
    name: "Colar de Prata",
    rank: 6,
    stats: accessoryStats(6, "nomade"),
  },
  // ── Rank 7 · Elite ──
  {
    id: "accessory_anel_rei",
    name: "Anel do Rei",
    rank: 7,
    stats: accessoryStats(7, "guerreiro"),
    set: "rei",
  },
  {
    id: "accessory_anel_arquimago",
    name: "Anel do Arquimago",
    rank: 7,
    stats: accessoryStats(7, "arcano"),
  },
  {
    id: "accessory_amuleto_titanio",
    name: "Amuleto de Titânio",
    rank: 7,
    stats: accessoryStats(7, "nomade"),
  },
  // ── Rank 8 · Mítico ──
  {
    id: "accessory_anel_mithril",
    name: "Anel de Mithril",
    rank: 8,
    stats: accessoryStats(8, "guerreiro"),
  },
  {
    id: "accessory_amuleto_obsidiana",
    name: "Amuleto de Obsidiana",
    rank: 8,
    stats: accessoryStats(8, "arcano"),
    set: "obsidiana",
  },
  {
    id: "accessory_amuleto_sombrio",
    name: "Amuleto Sombrio",
    rank: 8,
    stats: accessoryStats(8, "nomade"),
  },
  // ── Rank 9 · Lendário ──
  {
    id: "accessory_anel_lendario",
    name: "Anel Lendário",
    rank: 9,
    stats: accessoryStats(9, "guerreiro"),
    set: "lendario",
  },
  {
    id: "accessory_pingente_real",
    name: "Pingente Real do Arquimago",
    rank: 9,
    stats: accessoryStats(9, "arcano"),
  },
  {
    id: "accessory_amuleto_dragao",
    name: "Amuleto do Dragão",
    rank: 9,
    stats: accessoryStats(9, "nomade"),
  },
] as const;
