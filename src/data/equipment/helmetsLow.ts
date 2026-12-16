import { armorStats } from "./curves/curves";

/** HELMETS — itens de tier low (extraídos de `helmets.ts`). */
export const HELMETS_LOW = [
  // ── Rank 1 · Mequetrefe ──
  {
    id: "helmet_touca_algodao",
    name: "Touca de Algodão",
    rank: 1,
    stats: armorStats("helmet", 1, "guardiao"),
    set: "aprendiz",
  },
  {
    id: "helmet_chapeu_cendeiro",
    name: "Chapéu de Cendeiro",
    rank: 1,
    stats: armorStats("helmet", 1, "robusto"),
  },
  {
    id: "helmet_faixa_cabeca",
    name: "Faixa de Cabeça",
    rank: 1,
    stats: armorStats("helmet", 1, "agil"),
  },
  // ── Rank 2 · Capenga ──
  {
    id: "helmet_capacete_vigia",
    name: "Capacete de Vigia",
    rank: 2,
    stats: armorStats("helmet", 2, "guardiao"),
  },
  {
    id: "helmet_touca_rachada",
    name: "Touca Rachada",
    rank: 2,
    stats: armorStats("helmet", 2, "robusto"),
  },
  {
    id: "helmet_bandana_cinza",
    name: "Bandana Cinza",
    rank: 2,
    stats: armorStats("helmet", 2, "agil"),
  },
  // ── Rank 3 · Básico ──
  {
    id: "helmet_capacete_ferro",
    name: "Capacete de Ferro",
    rank: 3,
    stats: armorStats("helmet", 3, "guardiao"),
  },
  {
    id: "helmet_yvel_glasses",
    name: "Yvel glasses",
    rank: 3,
    stats: armorStats("helmet", 3, "robusto"),
  },
  {
    id: "helmet_mascara_pano",
    name: "Máscara da Sentinela",
    rank: 3,
    stats: armorStats("helmet", 3, "agil"),
    set: "sentinela",
  },
  // ── Rank 4 · Modesto ──
  {
    id: "helmet_capacete_bronze",
    name: "Capacete de Bronze",
    rank: 4,
    stats: armorStats("helmet", 4, "guardiao"),
  },
  {
    id: "helmet_morriao_couro",
    name: "Morrião de Couro",
    rank: 4,
    stats: armorStats("helmet", 4, "robusto"),
  },
  {
    id: "helmet_chapeu_cacador",
    name: "Chapéu do Caçador",
    rank: 4,
    stats: armorStats("helmet", 4, "agil"),
  },
  // ── Rank 5 · Excepcional ──
  {
    id: "helmet_elmo_reforcado",
    name: "Elmo Reforçado",
    rank: 5,
    stats: armorStats("helmet", 5, "guardiao"),
    set: "reforcado",
  },
  {
    id: "helmet_coroa_arcana",
    name: "Coroa Arcana",
    rank: 5,
    stats: armorStats("helmet", 5, "robusto"),
  },
  {
    id: "helmet_capacete_reluzente",
    name: "Capacete Reluzente",
    rank: 5,
    stats: armorStats("helmet", 5, "agil"),
  },
] as const;
