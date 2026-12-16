import { bookStats } from "@/data/equipment/curves/curves";

/** BOOKS — itens de tier low (extraídos de `books.ts`). */
export const BOOKS_LOW = [
  // ── Rank 1 · Mequetrefe ──
  {
    id: "weapon_livro_mestre",
    name: "Livro do Mestre",
    rank: 1,
    stats: bookStats(1, "erudito"),
  },
  {
    id: "weapon_caderno_feiticos",
    name: "Caderno de Feitiços",
    rank: 1,
    stats: bookStats(1, "erudito"),
  },
  {
    id: "weapon_livro_selos",
    name: "Livro de Selos",
    rank: 1,
    stats: bookStats(1, "selo"),
  },
  // ── Rank 2 · Capenga ──
  {
    id: "weapon_grimorio_velho",
    name: "Grimório Velho",
    rank: 2,
    stats: bookStats(2, "erudito"),
  },
  {
    id: "weapon_tombo_selos",
    name: "Tombo de Selos",
    rank: 2,
    stats: bookStats(2, "selo"),
  },
  {
    id: "weapon_profecia_rasgada",
    name: "Profecia Rasgada",
    rank: 2,
    stats: bookStats(2, "profecia"),
  },
  // ── Rank 3 · Básico ──
  {
    id: "weapon_grimorio_runas",
    name: "Grimório de Runas",
    rank: 3,
    stats: bookStats(3, "erudito"),
  },
  {
    id: "weapon_livro_selado",
    name: "Livro Selado",
    rank: 3,
    stats: bookStats(3, "selo"),
  },
  {
    id: "weapon_livro_profecia",
    name: "Livro da Profecia",
    rank: 3,
    stats: bookStats(3, "profecia"),
  },
  // ── Rank 4 · Modesto ──
  {
    id: "weapon_codice_antigo",
    name: "Códice Antigo",
    rank: 4,
    stats: bookStats(4, "erudito"),
  },
  {
    id: "weapon_tomo_selos",
    name: "Tomo dos Selos",
    rank: 4,
    stats: bookStats(4, "selo"),
  },
  {
    id: "weapon_oraculo_menor",
    name: "Oráculo Menor",
    rank: 4,
    stats: bookStats(4, "profecia"),
  },
  // ── Rank 5 · Excepcional ──
  {
    id: "weapon_grimorio_mago",
    name: "Grimório do Mago",
    rank: 5,
    stats: bookStats(5, "erudito"),
  },
  {
    id: "weapon_tomo_arquimago",
    name: "Tomo do Arquimago",
    rank: 5,
    stats: bookStats(5, "selo"),
  },
  {
    id: "weapon_livro_visoes",
    name: "Livro das Visões",
    rank: 5,
    stats: bookStats(5, "profecia"),
  },
] as const;
