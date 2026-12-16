import { bladeStats } from "@/data/equipment/curves/curves";

/** BLADES — itens de tier low (extraídos de `blades.ts`). */
export const BLADES_LOW = [
  // ── Rank 1 · Mequetrefe ──
  {
    id: "weapon_espada_ferro",
    name: "Espada de Ferro",
    rank: 1,
    stats: bladeStats(1, "aco"),
  },
  {
    id: "weapon_caneta_azul",
    name: "Caneta Azul",
    rank: 1,
    stats: bladeStats(1, "aco"),
  },
  {
    id: "weapon_bengala_juju",
    name: "Bengala de Juju",
    rank: 1,
    stats: bladeStats(1, "aco"),
  },
  // ── Rank 2 · Capenga ──
  {
    id: "weapon_faca_enferrujada",
    name: "Faca Enferrujada",
    rank: 2,
    stats: bladeStats(2, "aco"),
  },
  {
    id: "weapon_espada_curta",
    name: "Espada Curta",
    rank: 2,
    stats: bladeStats(2, "aco"),
  },
  {
    id: "weapon_lanca_torta",
    name: "Lança Torta",
    rank: 2,
    stats: bladeStats(2, "aco"),
  },
  // ── Rank 3 · Básico ──
  {
    id: "weapon_espada_aco",
    name: "Espada de Aço",
    rank: 3,
    stats: bladeStats(3, "aco"),
  },
  {
    id: "weapon_adaga_pesada",
    name: "Adaga Pesada",
    rank: 3,
    stats: bladeStats(3, "aco"),
  },
  {
    id: "weapon_machado_lenhador",
    name: "Machado de Lenhador",
    rank: 3,
    stats: bladeStats(3, "aco"),
  },
  // ── Rank 4 · Modesto ──
  {
    id: "weapon_espada_mercenario",
    name: "Espada do Mercenário",
    rank: 4,
    stats: bladeStats(4, "aco"),
  },
  {
    id: "weapon_cutelo_sanguinario",
    name: "Cutelo Sanguinário",
    rank: 4,
    stats: bladeStats(4, "sangue"),
  },
  {
    id: "weapon_lamina_cortante",
    name: "Lâmina Cortante",
    rank: 4,
    stats: bladeStats(4, "cortante"),
  },
  // ── Rank 5 · Excepcional ──
  {
    id: "weapon_espada_rei",
    name: "Espada do Rei",
    rank: 5,
    stats: bladeStats(5, "sangue"),
  },
  {
    id: "weapon_espada_batalha",
    name: "Espada de Batalha",
    rank: 5,
    stats: bladeStats(5, "aco"),
  },
  {
    id: "weapon_tizona",
    name: "Tizona",
    rank: 5,
    stats: bladeStats(5, "cortante"),
  },
] as const;
