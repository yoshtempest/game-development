import type { MageSpell } from "./types";

export const RAIKOU_SPELLS: readonly MageSpell[] = [
  {
    id: "electrify",
    name: "Eletrizar",
    description: "Eletriza o próprio corpo: corre mais rápido por 6s.",
    cost: 14,
    damage: 0,
    shape: { kind: "haste", durationMs: 6000 },
  },
  {
    id: "electricShots",
    name: "Disparos Elétricos",
    description: "Três disparos em sequência.",
    cost: 14,
    damage: 0.7,
    shape: { kind: "projectile", speed: 22, size: 40, count: 3 },
  },
  {
    id: "thunder",
    name: "Trovão",
    description: "Um raio cai em cima do inimigo mais próximo.",
    cost: 20,
    damage: 2.2,
    shape: { kind: "strike", radius: 90 },
  },
];
