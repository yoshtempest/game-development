import { armorStats } from "./curves/curves";

/** PANTS — itens de tier low (extraídos de `pants.ts`). */
export const PANTS_LOW = [
  // ── Rank 1 · Mequetrefe ──
  {
    id: "pants_calcas_aprendiz",
    name: "Calças do Aprendiz",
    rank: 1,
    stats: armorStats("pants", 1, "guardiao"),
    set: "aprendiz",
  },
  {
    id: "pants_calcas_remendadas",
    name: "Calças Remendadas",
    rank: 1,
    stats: armorStats("pants", 1, "robusto"),
  },
  {
    id: "pants_calcas_palha",
    name: "Calças de Palha",
    rank: 1,
    stats: armorStats("pants", 1, "agil"),
  },
  // ── Rank 2 · Capenga ──
  {
    id: "pants_calcas_couro",
    name: "Calças de Couro",
    rank: 2,
    stats: armorStats("pants", 2, "guardiao"),
  },
  {
    id: "pants_calcas_andarilho",
    name: "Calças do Andarilho",
    rank: 2,
    stats: armorStats("pants", 2, "robusto"),
    set: "andarilho",
  },
  {
    id: "pants_calcas_bandoleiro",
    name: "Calças do Bandoleiro",
    rank: 2,
    stats: armorStats("pants", 2, "agil"),
  },
  // ── Rank 3 · Básico ──
  {
    id: "pants_grevas_ferro",
    name: "Grevas de Ferro",
    rank: 3,
    stats: armorStats("pants", 3, "guardiao"),
  },
  {
    id: "pants_calcas_malha",
    name: "Calças de Malha",
    rank: 3,
    stats: armorStats("pants", 3, "robusto"),
  },
  {
    id: "pants_calcas_escudeiro",
    name: "Calças do Escudeiro",
    rank: 3,
    stats: armorStats("pants", 3, "agil"),
  },
  // ── Rank 4 · Modesto ──
  {
    id: "pants_calcas_cruzado",
    name: "Calças do Cruzado",
    rank: 4,
    stats: armorStats("pants", 4, "guardiao"),
    set: "cruzado",
  },
  {
    id: "pants_grevas_bronze",
    name: "Grevas de Bronze",
    rank: 4,
    stats: armorStats("pants", 4, "robusto"),
  },
  {
    id: "pants_calcas_esgrimista",
    name: "Calças do Esgrimista",
    rank: 4,
    stats: armorStats("pants", 4, "agil"),
  },
  // ── Rank 5 · Excepcional ──
  {
    id: "pants_calcas_reforcadas",
    name: "Calças Reforçadas",
    rank: 5,
    stats: armorStats("pants", 5, "guardiao"),
    set: "reforcado",
  },
  {
    id: "pants_grevas_batalha",
    name: "Grevas de Batalha",
    rank: 5,
    stats: armorStats("pants", 5, "robusto"),
  },
  {
    id: "pants_calcas_acrobata",
    name: "Calças do Acrobata",
    rank: 5,
    stats: armorStats("pants", 5, "agil"),
  },
] as const;
