import { armorStats } from "./curves/curves";

/** PANTS — itens de tier top (extraídos de `pants.ts`). */
export const PANTS_TOP = [
  // ── Rank 0 · Transcendente ──
  {
    id: "pants_calcas_transcendentes",
    name: "Calças Transcendentes",
    rank: 0,
    stats: armorStats("pants", 0, "guardiao"),
    set: "transcendente",
  },
  {
    id: "pants_grevas_astrais",
    name: "Grevas Astrais",
    rank: 0,
    stats: armorStats("pants", 0, "robusto"),
  },
  {
    id: "pants_calcas_vazio",
    name: "Calças do Vazio",
    rank: 0,
    stats: armorStats("pants", 0, "agil"),
  },
  // ── Rank EX · Divino ──
  {
    id: "pants_calcas_divinas",
    name: "Calças Divinas",
    rank: "EX",
    stats: armorStats("pants", "EX", "guardiao"),
    set: "divino",
  },
  {
    id: "pants_grevas_luz",
    name: "Grevas de Luz",
    rank: "EX",
    stats: armorStats("pants", "EX", "robusto"),
  },
  {
    id: "pants_calcas_graca",
    name: "Calças da Graça",
    rank: "EX",
    stats: armorStats("pants", "EX", "agil"),
  },
] as const;
