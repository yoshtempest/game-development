import type { BattleObstacle } from "@/utils/types/maps/battle";

/**
 * O que o golpe de um NPC coloca na arena além dele mesmo: bichos, torre,
 * pedras, esferas. É dado puro, movido pelo ataque a cada tick e desenhado por
 * `Entities/NpcArena`; um NPC novo não precisa de componente próprio.
 */
export type NpcArenaKind =
  | "toxicCritter"
  | "toxicMorty"
  | "toxicTower"
  | "toxicNet"
  | "toxicBlast"
  | "spring"
  | "floatingStone"
  | "heavyRock"
  | "meteorBall"
  | "meteorWarning"
  | "meteorBlast"
  | "genkiDama"
  | "genkiBlast";

export type NpcArenaObject = {
  id: number;
  kind: NpcArenaKind;
  /** Centro horizontal e base (pés), em px da arena. */
  x: number;
  y: number;
  width: number;
  height: number;
  direction?: "left" | "right";
  /** Golpes que já levou (pedra flutuante): muda a aparência ao rachar. */
  hits?: number;
  /** Altura em que ele para. Ausente numa pedra = quebrou e está caindo. */
  targetY?: number;
};

/** Feixe saindo de uma entidade do NPC (as três regras dos lasers). */
export type NpcArenaBeam = {
  tone: "toxic" | "kamehameha";
  fromX: number;
  toX: number;
  /** Centro vertical do feixe. */
  y: number;
  height: number;
  phase: "starting" | "active" | "ending";
};

export type NpcArena = {
  objects: NpcArenaObject[];
  beam: NpcArenaBeam | null;
  nextId: number;
  /** Pedras em que dá para pisar ou que barram o passo. Troca só ao mudar. */
  solids?: BattleObstacle[];
};
