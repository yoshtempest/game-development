import { bladeStats } from "@/data/equipment/curves/curves";

/** BLADES — itens de tier high (extraídos de `blades.ts`). */
export const BLADES_HIGH = [
  // ── Rank 6 · Superior ──
  {
    id: "weapon_espada_prata",
    name: "Espada de Prata",
    rank: 6,
    stats: bladeStats(6, "aco"),
  },
  {
    id: "weapon_machado_guerra",
    name: "Machado de Guerra",
    rank: 6,
    stats: bladeStats(6, "sangue"),
  },
  {
    id: "weapon_espada_curva",
    name: "Espada Curva",
    rank: 6,
    stats: bladeStats(6, "cortante"),
  },
  // ── Rank 7 · Elite ──
  {
    id: "weapon_espada_longa",
    name: "Espada Longa",
    rank: 7,
    stats: bladeStats(7, "aco"),
  },
  {
    id: "weapon_machado_berserker",
    name: "Machado do Berserker",
    rank: 7,
    stats: bladeStats(7, "sangue"),
  },
  {
    id: "weapon_chapolim_hammer",
    name: "Marreta do Chapolim",
    rank: 7,
    stats: bladeStats(7, "cortante"),
  },
  // ── Rank 8 · Mítico ──
  {
    id: "weapon_espada_samurai",
    name: "Espada do Samurai",
    rank: 8,
    stats: bladeStats(8, "aco"),
  },
  {
    id: "weapon_zanpaku",
    name: "Zanpaku",
    rank: 8,
    stats: bladeStats(8, "sangue"),
  },
  {
    id: "weapon_claymore",
    name: "Claymore",
    rank: 8,
    stats: bladeStats(8, "cortante"),
  },
  // ── Rank 9 · Lendário ──
  {
    id: "weapon_excalibur",
    name: "Excalibur",
    rank: 9,
    stats: bladeStats(9, "aco"),
  },
  {
    id: "weapon_caliburn",
    name: "Caliburn",
    rank: 9,
    stats: bladeStats(9, "aco"),
  },
  {
    id: "weapon_keyblade",
    name: "Keyblade",
    rank: 9,
    stats: bladeStats(9, "aco"),
  },
  {
    id: "weapon_nichirin",
    name: "Nichirin",
    rank: 9,
    stats: bladeStats(9, "aco"),
  },
  {
    id: "weapon_wado_ichimonji",
    name: "Wado Ichimonji",
    rank: 9,
    stats: bladeStats(9, "aco"),
  },
  { id: "weapon_enma", name: "Enma", rank: 9, stats: bladeStats(9, "aco") },
  {
    id: "weapon_zangetsu",
    name: "Zangetsu",
    rank: 9,
    stats: bladeStats(9, "sangue"),
  },
  {
    id: "weapon_muramasa",
    name: "Muramasa",
    rank: 9,
    stats: bladeStats(9, "sangue"),
  },
  {
    id: "weapon_gunblade",
    name: "Gunblade",
    rank: 9,
    stats: bladeStats(9, "sangue"),
  },
  {
    id: "weapon_chaos_sword",
    name: "Lâminas do Caos",
    rank: 9,
    stats: bladeStats(9, "sangue"),
  },
  {
    id: "weapon_thor_hammer",
    name: "Martelo do Thor",
    rank: 9,
    stats: bladeStats(9, "sangue"),
  },
  {
    id: "weapon_leviathan_axe",
    name: "Machado Leviatã",
    rank: 9,
    stats: bladeStats(9, "sangue"),
  },
  {
    id: "weapon_buster_sword",
    name: "Buster Sword",
    rank: 9,
    stats: bladeStats(9, "cortante"),
  },
  {
    id: "weapon_death_scythe",
    name: "Foice da Morte",
    rank: 9,
    stats: bladeStats(9, "cortante"),
  },
  {
    id: "weapon_dragon_slayer",
    name: "Dragon Slayer",
    rank: 9,
    stats: bladeStats(9, "cortante"),
  },
  {
    id: "weapon_tessaiga",
    name: "Tessaiga",
    rank: 9,
    stats: bladeStats(9, "cortante"),
  },
  {
    id: "weapon_dark_repulser",
    name: "Dark Repulser",
    rank: 9,
    stats: bladeStats(9, "cortante"),
  },
  {
    id: "weapon_escanor_axe",
    name: "Machado do Sol",
    rank: 9,
    stats: bladeStats(9, "cortante"),
  },
] as const;
