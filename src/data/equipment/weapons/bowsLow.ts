import { bowStats } from "@/data/equipment/curves/curves";

/** BOWS — itens de tier low (extraídos de `bows.ts`). */
export const BOWS_LOW = [
  // ── Rank 1 · Mequetrefe ──
  {
    id: "weapon_arco_galho",
    name: "Arco de Galho",
    rank: 1,
    stats: bowStats(1, "longo"),
  },
  {
    id: "weapon_besta_madeira",
    name: "Besta de Madeira",
    rank: 1,
    stats: bowStats(1, "longo"),
  },
  {
    id: "weapon_arco_curto",
    name: "Arco Curto",
    rank: 1,
    stats: bowStats(1, "pontaria"),
  },
  // ── Rank 2 · Capenga ──
  {
    id: "weapon_arco_freixo",
    name: "Arco de Freixo",
    rank: 2,
    stats: bowStats(2, "longo"),
  },
  {
    id: "weapon_besta_velha",
    name: "Besta Velha",
    rank: 2,
    stats: bowStats(2, "longo"),
  },
  {
    id: "weapon_arco_torto",
    name: "Arco Torto",
    rank: 2,
    stats: bowStats(2, "pontaria"),
  },
  // ── Rank 3 · Básico ──
  {
    id: "weapon_arco_preciso",
    name: "Arco Preciso",
    rank: 3,
    stats: bowStats(3, "longo"),
  },
  {
    id: "weapon_artemis",
    name: "Artemis",
    rank: 3,
    stats: bowStats(3, "pontaria"),
  },
  {
    id: "weapon_besta_cacador",
    name: "Besta do Caçador",
    rank: 3,
    stats: bowStats(3, "perfurante"),
  },
  // ── Rank 4 · Modesto ──
  {
    id: "weapon_arco_guerra",
    name: "Arco de Guerra",
    rank: 4,
    stats: bowStats(4, "longo"),
  },
  {
    id: "weapon_arco_ebano",
    name: "Arco de Ébano",
    rank: 4,
    stats: bowStats(4, "pontaria"),
  },
  {
    id: "weapon_besta_pesada",
    name: "Besta Pesada",
    rank: 4,
    stats: bowStats(4, "perfurante"),
  },
  // ── Rank 5 · Excepcional ──
  {
    id: "weapon_arco_arqueiro",
    name: "Arco do Arqueiro",
    rank: 5,
    stats: bowStats(5, "longo"),
  },
  {
    id: "weapon_besta_epica",
    name: "Besta Épica",
    rank: 5,
    stats: bowStats(5, "pontaria"),
  },
  {
    id: "weapon_arco_longo",
    name: "Arco de Cerco",
    rank: 5,
    stats: bowStats(5, "perfurante"),
  },
] as const;
