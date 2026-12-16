import { bookStats } from "@/data/equipment/curves/curves";

/** BOOKS — itens de tier top (extraídos de `books.ts`). */
export const BOOKS_TOP = [
  // ── Rank 0 · Transcendente ──
  {
    id: "weapon_codice_transcendente",
    name: "Códice Transcendente",
    rank: 0,
    stats: bookStats(0, "erudito"),
  },
  {
    id: "weapon_tomo_vazio",
    name: "Tomo do Vazio",
    rank: 0,
    stats: bookStats(0, "selo"),
  },
  {
    id: "weapon_oraculo_transcendente",
    name: "Oráculo Transcendente",
    rank: 0,
    stats: bookStats(0, "profecia"),
  },
  // ── Rank EX · Divino ──
  {
    id: "weapon_codice_divino",
    name: "Códice Divino",
    rank: "EX",
    stats: bookStats("EX", "erudito"),
    set: "divino",
  },
  {
    id: "weapon_livro_deuses",
    name: "Livro dos Deuses",
    rank: "EX",
    stats: bookStats("EX", "selo"),
  },
  {
    id: "weapon_profecia_divina",
    name: "Profecia Divina",
    rank: "EX",
    stats: bookStats("EX", "profecia"),
  },
] as const;
