import { staffStats } from "@/data/equipment/curves/curves";

/** STAFFS — itens de tier low (extraídos de `staffs.ts`). */
export const STAFFS_LOW = [
  // ── Rank 1 · Mequetrefe ──
  {
    id: "weapon_cajado_aprendiz",
    name: "Cajado do Aprendiz",
    rank: 1,
    class: "arma",
    stats: staffStats(1, "runico"),
  },
  {
    id: "weapon_varinha_pinho",
    name: "Varinha de Pinho",
    rank: 1,
    stats: staffStats(1, "runico"),
  },
  {
    id: "weapon_cajado_torto",
    name: "Cajado Torto",
    rank: 1,
    stats: staffStats(1, "real"),
  },
  // ── Rank 2 · Capenga ──
  {
    id: "weapon_cajado_pedra",
    name: "Cajado de Pedra",
    rank: 2,
    stats: staffStats(2, "runico"),
  },
  {
    id: "weapon_cajado_betula",
    name: "Cajado de Bétula",
    rank: 2,
    stats: staffStats(2, "real"),
  },
  {
    id: "weapon_varinha_osso",
    name: "Varinha de Osso",
    rank: 2,
    stats: staffStats(2, "ancestral"),
  },
  // ── Rank 3 · Básico ──
  {
    id: "weapon_cajado_runas",
    name: "Cajado de Runas",
    rank: 3,
    class: "arma",
    stats: staffStats(3, "runico"),
  },
  {
    id: "weapon_cajado_mago",
    name: "Cajado do Mago",
    rank: 3,
    class: "arma",
    stats: staffStats(3, "runico"),
  },
  {
    id: "weapon_cajado_viajante",
    name: "Cajado do Viajante",
    rank: 3,
    stats: staffStats(3, "real"),
  },
  // ── Rank 4 · Modesto ──
  {
    id: "weapon_cajado_bronze",
    name: "Cajado de Bronze",
    rank: 4,
    stats: staffStats(4, "runico"),
  },
  {
    id: "weapon_cetro_guerra",
    name: "Cetro de Guerra",
    rank: 4,
    stats: staffStats(4, "real"),
  },
  {
    id: "weapon_cajado_antigos",
    name: "Cajado dos Antigos",
    rank: 4,
    stats: staffStats(4, "ancestral"),
  },
  // ── Rank 5 · Excepcional ──
  {
    id: "weapon_cajado_arquimago",
    name: "Cajado do Arquimago",
    rank: 5,
    class: "arma",
    stats: staffStats(5, "ancestral"),
  },
  {
    id: "weapon_cajado_runico",
    name: "Cajado Rúnico",
    rank: 5,
    stats: staffStats(5, "runico"),
  },
  {
    id: "weapon_cajado_rei",
    name: "Cajado do Rei",
    rank: 5,
    stats: staffStats(5, "real"),
  },
] as const;
