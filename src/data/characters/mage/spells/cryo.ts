import type { MageSpell } from "./types";

export const CRYO_SPELLS: readonly MageSpell[] = [
  {
    id: "iceSpikes",
    name: "Espinhos de Gelo",
    description: "Espinhos de gelo brotam longe do mago.",
    cost: 16,
    damage: 1.7,
    shape: { kind: "eruption", reach: 320, radius: 110 },
  },
  {
    id: "iceRupture",
    name: "Ruptura de Gelo",
    description: "O chão racha à frente e solta gelo.",
    cost: 18,
    damage: 2,
    shape: { kind: "eruption", reach: 170, radius: 130 },
  },
  {
    id: "absoluteZero",
    name: "Congelar",
    description: "Congela todos os inimigos por 3s. Consome muita mana.",
    cost: 50,
    damage: 0.6,
    shape: { kind: "freezeAll", durationMs: 3000 },
  },
];
