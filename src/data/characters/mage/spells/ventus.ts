import type { MageSpell } from "./types";

export const VENTUS_SPELLS: readonly MageSpell[] = [
  {
    id: "swiftSteps",
    name: "Passos Rápidos",
    description: "Corre mais rápido e pode pular três vezes seguidas por 8s.",
    cost: 14,
    damage: 0,
    shape: { kind: "haste", durationMs: 8000 },
  },
  {
    id: "gust",
    name: "Empurrão",
    description: "Rajada que joga os inimigos para longe.",
    cost: 10,
    damage: 0.4,
    shape: { kind: "shove", distance: 280 },
  },
  {
    id: "mageTornado",
    name: "Tornado",
    description: "Tornado que atravessa a arena e levanta quem encontra.",
    cost: 20,
    damage: 1.6,
    shape: { kind: "wave", speed: 8, size: 150, push: 60 },
  },
  {
    id: "windPull",
    name: "Puxão",
    description: "Traz os inimigos para perto do mago.",
    cost: 10,
    damage: 0.4,
    shape: { kind: "shove", distance: -400 },
  },
];
