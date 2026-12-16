import { staffStats } from "@/data/equipment/curves/curves";

/** STAFFS — itens de tier high (extraídos de `staffs.ts`). */
export const STAFFS_HIGH = [
  // ── Rank 6 · Superior ──
  {
    id: "weapon_cajado_prata",
    name: "Cajado de Prata",
    rank: 6,
    stats: staffStats(6, "runico"),
  },
  {
    id: "weapon_cetro_jade",
    name: "Cetro de Jade",
    rank: 6,
    stats: staffStats(6, "real"),
  },
  {
    id: "weapon_varinha_espiritos",
    name: "Varinha dos Espíritos",
    rank: 6,
    stats: staffStats(6, "ancestral"),
  },
  // ── Rank 7 · Elite ──
  {
    id: "weapon_cetro_real",
    name: "Cetro Real",
    rank: 7,
    stats: staffStats(7, "real"),
  },
  {
    id: "weapon_cajado_mago_mestre",
    name: "Cajado do Mago Mestre",
    rank: 7,
    class: "arma",
    stats: staffStats(7, "ancestral"),
  },
  {
    id: "weapon_cajado_arcano",
    name: "Cajado Arcano",
    rank: 7,
    stats: staffStats(7, "runico"),
  },
  // ── Rank 8 · Mítico ──
  // Id antigo duplicado (`weapon_cetro_real` também no rank 7) renomeado para
  // `weapon_cetro_grande`: o Map por id mantinha só uma das duas versões.
  {
    id: "weapon_cetro_grande",
    name: "Cetro Grande",
    rank: 8,
    stats: staffStats(8, "real"),
  },
  {
    id: "weapon_cajado_obsidiana",
    name: "Cajado de Obsidiana",
    rank: 8,
    stats: staffStats(8, "runico"),
  },
  {
    id: "weapon_varinha_mitica",
    name: "Varinha Mítica",
    rank: 8,
    stats: staffStats(8, "ancestral"),
  },
  // ── Rank 9 · Lendário ──
  {
    id: "weapon_cajado_real_arquimago",
    name: "Cajado Real do Arquimago",
    rank: 9,
    class: "arma",
    stats: staffStats(9, "ancestral"),
  },
  {
    id: "weapon_elder_wand",
    name: "Varinha das Varinhas",
    rank: 9,
    stats: staffStats(9, "ancestral"),
  },
  {
    id: "weapon_odin_stuff",
    name: "Cajado de odin",
    rank: 9,
    stats: staffStats(9, "ancestral"),
  },
] as const;
