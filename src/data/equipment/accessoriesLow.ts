import { accessoryStats } from "./curves/curves";

/** ACCESSORIES — itens de tier low (extraídos de `accessories.ts`). */
export const ACCESSORIES_LOW = [
  // ── Rank 1 · Mequetrefe ──
  {
    id: "accessory_anel_latao",
    name: "Anel de Latão",
    rank: 1,
    stats: accessoryStats(1, "guerreiro"),
  },
  {
    id: "accessory_pingente_mago",
    name: "Pingente do Mago",
    rank: 1,
    stats: accessoryStats(1, "arcano"),
  },
  {
    id: "accessory_colar_osso",
    name: "Colar de Osso",
    rank: 1,
    stats: accessoryStats(1, "nomade"),
  },
  // ── Rank 2 · Capenga ──
  {
    id: "accessory_anel_bronze",
    name: "Anel de Bronze",
    rank: 2,
    stats: accessoryStats(2, "guerreiro"),
  },
  {
    id: "accessory_colar_andarilho",
    name: "Colar do Andarilho",
    rank: 2,
    stats: accessoryStats(2, "arcano"),
    set: "andarilho",
  },
  {
    id: "accessory_amuleto_rachado",
    name: "Amuleto Rachado",
    rank: 2,
    stats: accessoryStats(2, "nomade"),
  },
  // ── Rank 3 · Básico ──
  {
    id: "accessory_anel_prata",
    name: "Anel de Prata",
    rank: 3,
    stats: accessoryStats(3, "guerreiro"),
  },
  {
    id: "accessory_anel_mago",
    name: "Anel do Mago",
    rank: 3,
    stats: accessoryStats(3, "arcano"),
  },
  {
    id: "accessory_pingente_arquimago",
    name: "Pingente do Arquimago",
    rank: 3,
    stats: accessoryStats(3, "arcano"),
  },
  // ── Rank 4 · Modesto ──
  {
    id: "accessory_amuleto_cruzado",
    name: "Amuleto do Cruzado",
    rank: 4,
    stats: accessoryStats(4, "guerreiro"),
    set: "cruzado",
  },
  {
    id: "accessory_colar_cristal",
    name: "Colar de Cristal",
    rank: 4,
    stats: accessoryStats(4, "arcano"),
  },
  {
    id: "accessory_anel_pedra",
    name: "Anel de Pedra",
    rank: 4,
    stats: accessoryStats(4, "nomade"),
  },
  // ── Rank 5 · Excepcional ──
  {
    id: "accessory_anel_ouro",
    name: "Anel de Ouro",
    rank: 5,
    stats: accessoryStats(5, "guerreiro"),
  },
  {
    id: "accessory_pingente_ouro",
    name: "Pingente de Ouro",
    rank: 5,
    stats: accessoryStats(5, "arcano"),
  },
  {
    id: "accessory_anel_safira",
    name: "Anel de Safira",
    rank: 5,
    stats: accessoryStats(5, "nomade"),
  },
] as const;
