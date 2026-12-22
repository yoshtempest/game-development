import type { MageElement } from "@/data/characters/mage/elements";

/** Propriedade de um elemento sobre quem a magia acerta. */
export type ElementTargetEffect =
  | { kind: "burn"; durationMs: number }
  | { kind: "slow"; durationMs: number; speed: number; cooldown: number }
  | { kind: "paralyze"; durationMs: number }
  | { kind: "mind"; durationMs: number }
  | { kind: "push"; distance: number }
  | { kind: "freeze"; durationMs: number }
  | { kind: "blind"; durationMs: number; missChance: number }
  | { kind: "root"; durationMs: number };

export type ElementProperty = {
  /** Efeito no inimigo acertado e a chance dele por acerto. */
  target?: ElementTargetEffect & { chance: number };
  /** Bônus de velocidade do mago ao acertar. */
  swiftMs?: number;
  /** Cura do mago ao acertar, em fração da vida máxima. */
  healRatio?: number;
  damageMultiplier?: number;
  /** A magia que brota do chão deixa pedras que barram inimigos. */
  leavesRocksMs?: number;
};

/**
 * Propriedade de cada elemento (issue #724): vale para toda magia de dano
 * lançada com ele.
 *
 * Decisão para revisar: a issue diz o que cada elemento faz, sem chance nem
 * duração.
 */
export const ELEMENT_PROPERTIES: Record<MageElement, ElementProperty> = {
  Pyrus: { target: { kind: "burn", durationMs: 5000, chance: 0.6 } },
  Aquos: {
    target: {
      kind: "slow",
      durationMs: 3000,
      speed: 0.5,
      cooldown: 1.5,
      chance: 1,
    },
  },
  Electricus: {
    target: { kind: "paralyze", durationMs: 1200, chance: 0.3 },
    swiftMs: 3000,
  },
  Darkus: { target: { kind: "mind", durationMs: 2500, chance: 0.5 } },
  Subterra: { damageMultiplier: 1.25, leavesRocksMs: 2500 },
  Ventus: {
    target: { kind: "push", distance: 60, chance: 1 },
    swiftMs: 3000,
  },
  Cryo: { target: { kind: "freeze", durationMs: 1500, chance: 0.35 } },
  Haos: {
    target: { kind: "blind", durationMs: 3000, missChance: 0.5, chance: 0.4 },
    healRatio: 0.02,
  },
  Natura: {
    target: { kind: "root", durationMs: 1500, chance: 0.35 },
    healRatio: 0.03,
  },
};

/** O que o "mind" do Darkus pode causar, sorteado a cada vez. */
export const DARKUS_MIND_EFFECTS = ["fear", "confuse", "blind"] as const;
