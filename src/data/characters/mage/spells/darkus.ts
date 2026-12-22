import type { MageSpell } from "./types";

export const DARKUS_SPELLS: readonly MageSpell[] = [
  {
    id: "darkHands",
    name: "Prisão Sombria",
    description: "Mãos saem do chão e agarram o inimigo por 3s.",
    cost: 16,
    damage: 0.8,
    shape: { kind: "prison", durationMs: 3000 },
  },
  {
    id: "shadowBall",
    name: "Shadow Ball",
    description: "Esfera de sombra que estoura no primeiro inimigo.",
    cost: 13,
    damage: 1.7,
    shape: { kind: "projectile", speed: 12, size: 75 },
  },
  {
    id: "necromancy",
    name: "Necromancia",
    description: "Invoca o último monstro cuja alma foi capturada. Uma vez por batalha.",
    cost: 35,
    damage: 0,
    shape: { kind: "necromancy" },
  },
  {
    id: "captureSoul",
    name: "Capturar Alma",
    description: "Marca o inimigo principal, até a classe épica. Vencendo a batalha, a alma dele passa a servir a Necromancia.",
    cost: 20,
    damage: 0,
    shape: { kind: "captureSoul" },
  },
];
