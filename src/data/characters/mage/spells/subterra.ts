import type { MageSpell } from "./types";

export const SUBTERRA_SPELLS: readonly MageSpell[] = [
  {
    id: "rockThrow",
    name: "Arremesso de Pedras",
    description: "Duas pedras pesadas em sequência.",
    cost: 13,
    damage: 1,
    shape: { kind: "projectile", speed: 13, size: 65, count: 2 },
  },
  {
    id: "stonePrison",
    name: "Esfera de Pedra",
    description: "Fecha o inimigo numa esfera de pedra: ele não anda nem ataca por 2s.",
    cost: 22,
    damage: 0.8,
    shape: { kind: "prison", durationMs: 2000, stun: true },
  },
  {
    id: "stoneSpikes",
    name: "Espinhos de Pedra",
    description: "Espinhos de pedra brotam à frente.",
    cost: 16,
    damage: 1.9,
    shape: { kind: "eruption", reach: 200, radius: 130 },
  },
  {
    id: "stoneArmor",
    name: "Armadura de Pedra",
    description: "Cobre o mago com um escudo de 20% da vida máxima.",
    cost: 20,
    damage: 0,
    shape: { kind: "armor", shieldRatio: 0.2 },
  },
  {
    id: "stoneWall",
    name: "Muralha",
    description: "Ergue uma muralha que segura inimigos e projéteis por 5s.",
    cost: 18,
    damage: 0,
    shape: { kind: "wall", durationMs: 5000 },
  },
];
