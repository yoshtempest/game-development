import type { MageSpell } from "./types";

export const PYRUS_SPELLS: readonly MageSpell[] = [
  {
    id: "fireball",
    name: "Bola de Fogo",
    description: "Lança uma bola de fogo que estoura no primeiro inimigo.",
    cost: 12,
    damage: 1.6,
    shape: { kind: "projectile", speed: 14, size: 70 },
  },
  {
    id: "fireRupture",
    name: "Ruptura de Fogo",
    description: "O chão racha à frente e solta fogo.",
    cost: 18,
    damage: 2,
    shape: { kind: "eruption", reach: 170, radius: 130 },
  },
  {
    id: "fireArrow",
    name: "Flecha de Fogo",
    description: "Flecha rápida que atravessa os inimigos.",
    cost: 10,
    damage: 1.1,
    shape: { kind: "projectile", speed: 26, size: 50, pierce: true },
  },
  {
    id: "fireSpikes",
    name: "Espinhos de Fogo",
    description: "Espinhos em brasa brotam longe do mago.",
    cost: 16,
    damage: 1.7,
    shape: { kind: "eruption", reach: 320, radius: 110 },
  },
];
