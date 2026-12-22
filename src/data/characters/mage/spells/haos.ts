import type { MageSpell } from "./types";

export const HAOS_SPELLS: readonly MageSpell[] = [
  {
    id: "holyHeal",
    name: "Cura",
    description: "Segure para curar 1% da vida a cada 0,5s. Gasta mana a cada pulso.",
    cost: 3,
    damage: 0,
    shape: { kind: "channelHeal" },
  },
  {
    id: "holyFlash",
    name: "Flash",
    description: "Clarão que cega os inimigos: metade dos golpes erra por 5s.",
    cost: 14,
    damage: 0,
    shape: { kind: "blind", durationMs: 5000, missChance: 0.5 },
  },
  {
    id: "energySphere",
    name: "Esfera de Energia",
    description: "Esfera de luz que estoura no primeiro inimigo.",
    cost: 13,
    damage: 1.7,
    shape: { kind: "projectile", speed: 13, size: 75 },
  },
];
