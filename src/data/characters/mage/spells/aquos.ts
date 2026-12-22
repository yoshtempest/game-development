import type { MageSpell } from "./types";

export const AQUOS_SPELLS: readonly MageSpell[] = [
  {
    id: "waterBubble",
    name: "Bolha de Água",
    description: "Bolha grande e lenta que persegue o inimigo.",
    cost: 10,
    damage: 1.3,
    shape: { kind: "projectile", speed: 7, size: 90, homing: true },
  },
  {
    id: "mageTsunami",
    name: "Tsunami",
    description: "Onda que varre a arena e arrasta os inimigos.",
    cost: 25,
    damage: 1.8,
    shape: { kind: "wave", speed: 11, size: 190, push: 160 },
  },
  {
    id: "waterJet",
    name: "Jato d'Água",
    description: "Jato veloz que atravessa os inimigos.",
    cost: 12,
    damage: 1.2,
    shape: { kind: "projectile", speed: 24, size: 60, pierce: true },
  },
];
