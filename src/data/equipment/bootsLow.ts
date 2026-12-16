import { armorStats } from "./curves/curves";

/** BOOTS — itens de tier low (extraídos de `boots.ts`). */
export const BOOTS_LOW = [
  // ── Rank 1 · Mequetrefe ──
  {
    id: "boots_sandalias_humildade",
    name: "Sandálias da Humildade",
    rank: 1,
    stats: armorStats("boots", 1, "guardiao"),
  },
  {
    id: "boots_chinelos_babidi",
    name: "Chinelos de Babidi",
    rank: 1,
    stats: armorStats("boots", 1, "robusto"),
  },
  {
    id: "boots_sapatos_pano",
    name: "Sapatos de Pano",
    rank: 1,
    stats: armorStats("boots", 1, "agil"),
  },
  // ── Rank 2 · Capenga ──
  {
    id: "boots_botas_andarilho",
    name: "Botas do Andarilho",
    rank: 2,
    stats: armorStats("boots", 2, "guardiao"),
    set: "andarilho",
  },
  {
    id: "boots_botas_velhas",
    name: "Botas Velhas",
    rank: 2,
    stats: armorStats("boots", 2, "robusto"),
  },
  {
    id: "boots_sapatos_fugitivo",
    name: "Sapatos do Fugitivo",
    rank: 2,
    stats: armorStats("boots", 2, "agil"),
  },
  // ── Rank 3 · Básico ──
  {
    id: "boots_botas_couro",
    name: "Botas de Couro",
    rank: 3,
    stats: armorStats("boots", 3, "guardiao"),
  },
  {
    id: "boots_botas_pesadas",
    name: "Botas Pesadas",
    rank: 3,
    stats: armorStats("boots", 3, "robusto"),
  },
  {
    id: "boots_grevas_sentinela",
    name: "Grevas da Sentinela",
    rank: 3,
    stats: armorStats("boots", 3, "agil"),
    set: "sentinela",
  },
  // ── Rank 4 · Modesto ──
  {
    id: "boots_botas_bronze",
    name: "Botas de Bronze",
    rank: 4,
    stats: armorStats("boots", 4, "guardiao"),
  },
  {
    id: "boots_grevas_malha",
    name: "Grevas de Malha",
    rank: 4,
    stats: armorStats("boots", 4, "robusto"),
  },
  {
    id: "boots_sapatos_mensageiro",
    name: "Sapatos do Mensageiro",
    rank: 4,
    stats: armorStats("boots", 4, "agil"),
  },
  // ── Rank 5 · Excepcional ──
  {
    id: "boots_botas_epicas",
    name: "Botas Épicas",
    rank: 5,
    stats: armorStats("boots", 5, "guardiao"),
  },
  {
    id: "boots_botas_batalha",
    name: "Botas de Batalha",
    rank: 5,
    stats: armorStats("boots", 5, "robusto"),
  },
  {
    id: "boots_botas_ligeiras",
    name: "Botas Ligeiras",
    rank: 5,
    stats: armorStats("boots", 5, "agil"),
  },
] as const;
