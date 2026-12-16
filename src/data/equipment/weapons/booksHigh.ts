import { bookStats } from "@/data/equipment/curves/curves";

/** BOOKS — itens de tier high (extraídos de `books.ts`). */
export const BOOKS_HIGH = [
  // ── Rank 6 · Superior ──
  {
    id: "weapon_codice_arcano",
    name: "Códice Arcano",
    rank: 6,
    stats: bookStats(6, "erudito"),
  },
  {
    id: "weapon_livro_pedra",
    name: "Livro de Pedra",
    rank: 6,
    stats: bookStats(6, "selo"),
  },
  {
    id: "weapon_livro_profecias",
    name: "Livro das Profecias",
    rank: 6,
    stats: bookStats(6, "profecia"),
  },
  // ── Rank 7 · Elite ──
  {
    id: "weapon_tomo_mestre",
    name: "Tomo do Mestre",
    rank: 7,
    stats: bookStats(7, "erudito"),
  },
  {
    id: "weapon_codice_selado",
    name: "Códice Selado",
    rank: 7,
    stats: bookStats(7, "selo"),
  },
  {
    id: "weapon_profecia_rei",
    name: "Profecia do Rei",
    rank: 7,
    stats: bookStats(7, "profecia"),
  },
  // ── Rank 8 · Mítico ──
  {
    id: "weapon_codice_mitico",
    name: "Códice Mítico",
    rank: 8,
    stats: bookStats(8, "erudito"),
  },
  {
    id: "weapon_tomo_obsidiana",
    name: "Tomo de Obsidiana",
    rank: 8,
    stats: bookStats(8, "selo"),
  },
  {
    id: "weapon_oraculo_mitico",
    name: "Oráculo Mítico",
    rank: 8,
    stats: bookStats(8, "profecia"),
  },
  // ── Rank 9 · Lendário ──
  {
    id: "weapon_grimorio_lendario",
    name: "Grimório Lendário",
    rank: 9,
    stats: bookStats(9, "erudito"),
  },
  {
    id: "weapon_codice_lendario",
    name: "Códice Lendário",
    rank: 9,
    stats: bookStats(9, "selo"),
  },
  {
    id: "weapon_profecia_lendaria",
    name: "Profecia Lendária",
    rank: 9,
    stats: bookStats(9, "profecia"),
  },
] as const;
