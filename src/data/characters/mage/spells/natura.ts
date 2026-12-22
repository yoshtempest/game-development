import type { MageSpell } from "./types";

export const NATURA_SPELLS: readonly MageSpell[] = [
  {
    id: "vines",
    name: "Vinhas",
    description: "Vinhas prendem o inimigo no lugar por 3,5s.",
    cost: 14,
    damage: 0.7,
    shape: { kind: "prison", durationMs: 3500 },
  },
  {
    id: "vineWhip",
    name: "Vine Whip",
    description: "Chicote de plantas que acerta quem está na frente.",
    cost: 9,
    damage: 1.5,
    shape: { kind: "melee", reach: 130, radius: 130 },
  },
  {
    id: "daisy",
    name: "Margarida",
    description: "Planta um monstro que ataca quem chega perto por 8s.",
    cost: 24,
    damage: 0.6,
    shape: { kind: "turret", durationMs: 8000, everyMs: 1000, radius: 170 },
  },
];
