import {
  vigiaJoaoDefeatedDialogue,
  vigiaJoaoWarningDialogue,
  vigiaJoaquimDefeatedDialogue,
  vigiaJoaquimWarningDialogue,
  vigiaLandoDefeatedDialogue,
  vigiaLandoWarningDialogue,
} from "@/data/dialogues/guards";
import {
  GUARD_BATTLE_ROUTES,
  HALL_ROUTES,
  LIBRARY_ROUTES,
} from "@/scenes/shared/routes";
import { npcPath } from "@/utils/paths";

/** Tempo de cada passo e pausa na virada, igual à saída do Juan Derson. */
export const GUARD_STEP_MS = 300;
export const GUARD_TURN_MS = 300;

export type GuardId = "vigiaJoao" | "vigiaJoaquim" | "vigiaLando";

export type GuardPose = {
  src: string;
  gridX: number;
  gridY: number;
  direction: Direction;
  flipX?: boolean;
  ms: number;
};

export type GuardConfig = {
  id: GuardId;
  sceneRoute: string;
  defeatedFlag: FlagId;
  leftFlag: FlagId;
  battleRoute: string;
  idleSprite: string;
  startPos: { gridX: number; gridY: number };
  /** Tiles da porta guardada pelo vigia. */
  doorTiles: readonly { x: number; y: number }[];
  /** Para onde o jogador recua se escolher "Entendido, vou embora". */
  retreatPosition: ExplorePosition;
  warningDialogue: Dialogue[];
  defeatedDialogue: Dialogue[];
  /** Percurso passo a passo do vigia indo embora até sair da visão do jogador. */
  exitRoute: readonly GuardPose[];
};

function buildWalkDownRoute(
  guardId: GuardId,
  x: number,
  fromY: number,
  toY: number,
): GuardPose[] {
  const sprite = npcPath(`/${guardId}/default.webp`);
  const poses: GuardPose[] = [
    { src: sprite, gridX: x, gridY: fromY, direction: "down", ms: GUARD_TURN_MS },
  ];
  for (let y = fromY + 1; y <= toY; y++) {
    poses.push({
      src: sprite,
      gridX: x,
      gridY: y,
      direction: "down",
      ms: GUARD_STEP_MS,
    });
  }
  return poses;
}

/**
 * Percurso do Vigia João em `hall/jailson-one`: sai de (14,7), anda pela
 * linha 7 livre até o centro do corredor (9,7) sem passar por cima do jogador
 * em (14,8), e desce pelo meio até sair da tela.
 */
function buildVigiaJoaoExitRoute(): GuardPose[] {
  const walkLeft = npcPath("/vigiaJoao/walk.webp");
  const walkDown = npcPath("/vigiaJoao/default.webp");
  const poses: GuardPose[] = [
    { src: walkLeft, gridX: 14, gridY: 7, direction: "left", ms: GUARD_TURN_MS },
  ];

  for (let x = 13; x >= 9; x--) {
    poses.push({
      src: walkLeft,
      gridX: x,
      gridY: 7,
      direction: "left",
      ms: GUARD_STEP_MS,
    });
  }

  poses.push({
    src: walkDown,
    gridX: 9,
    gridY: 7,
    direction: "down",
    ms: GUARD_TURN_MS,
  });

  for (let y = 8; y <= 15; y++) {
    poses.push({
      src: walkDown,
      gridX: 9,
      gridY: y,
      direction: "down",
      ms: GUARD_STEP_MS,
    });
  }

  return poses;
}

export const GUARDS: Record<GuardId, GuardConfig> = {
  vigiaJoao: {
    id: "vigiaJoao",
    sceneRoute: HALL_ROUTES.JAILSON_ONE,
    defeatedFlag: "vigiaJoao",
    leftFlag: "vigiaJoaoLeft",
    battleRoute: GUARD_BATTLE_ROUTES.JOAO,
    idleSprite: npcPath("/vigiaJoao/default.webp"),
    startPos: { gridX: 14, gridY: 7 },
    doorTiles: [{ x: 15, y: 8 }],
    retreatPosition: { x: 14, y: 8, direction: "left" },
    warningDialogue: vigiaJoaoWarningDialogue,
    defeatedDialogue: vigiaJoaoDefeatedDialogue,
    exitRoute: buildVigiaJoaoExitRoute(),
  },
  vigiaJoaquim: {
    id: "vigiaJoaquim",
    sceneRoute: HALL_ROUTES.THIRD_CLASS,
    defeatedFlag: "vigiaJoaquim",
    leftFlag: "vigiaJoaquimLeft",
    battleRoute: GUARD_BATTLE_ROUTES.JOAQUIM,
    idleSprite: npcPath("/vigiaJoaquim/default.webp"),
    startPos: { gridX: 11, gridY: 2 },
    doorTiles: [
      { x: 9, y: 2 },
      { x: 10, y: 2 },
    ],
    retreatPosition: { x: 9, y: 3, direction: "down" },
    warningDialogue: vigiaJoaquimWarningDialogue,
    defeatedDialogue: vigiaJoaquimDefeatedDialogue,
    exitRoute: buildWalkDownRoute("vigiaJoaquim", 11, 2, 14),
  },
  vigiaLando: {
    id: "vigiaLando",
    sceneRoute: LIBRARY_ROUTES.THREE,
    defeatedFlag: "vigiaLando",
    leftFlag: "vigiaLandoLeft",
    battleRoute: GUARD_BATTLE_ROUTES.LANDO,
    idleSprite: npcPath("/vigiaLando/default.webp"),
    startPos: { gridX: 9, gridY: 2 },
    doorTiles: [{ x: 8, y: 2 }],
    retreatPosition: { x: 8, y: 3, direction: "down" },
    warningDialogue: vigiaLandoWarningDialogue,
    defeatedDialogue: vigiaLandoDefeatedDialogue,
    exitRoute: buildWalkDownRoute("vigiaLando", 9, 2, 14),
  },
};

const GUARDS_BY_ROUTE: Partial<Record<string, GuardConfig>> = Object.fromEntries(
  Object.values(GUARDS).map((guard) => [guard.sceneRoute, guard]),
);

export function getGuardForScene(route: string): GuardConfig | undefined {
  return GUARDS_BY_ROUTE[route];
}
