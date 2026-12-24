import { FOUR_HUNDRED_MS, ONE_THOUSAND_MS } from "@/data/ms";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import { BATTLE_LIMITS } from "@/gameRules/movement/constants";
import {
  addArenaObject,
  getNpcArena,
  removeArenaObjects,
  syncArenaSolids,
} from "@/gameRules/npc/arena";
import type { NpcArena, NpcArenaObject } from "@/utils/types/npc/arena";
import type { BehaviorContext } from "@/utils/types/npc/npcBehavior";

const GROUND_Y = BATTLE_SPAWN.npc.y;

/**
 * Onde flutua cada pedra (topo). A primeira e a terceira se alcançam pulando
 * do chão; a do meio, de cima delas ou por uma mola.
 */
export const STONE_SPOTS = [
  { x: 330, y: 440 },
  { x: 510, y: 330 },
  { x: 690, y: 440 },
] as const;
export const SPRING_XS = [210, 820] as const;

const STONE_WIDTH = 130;
const STONE_HEIGHT = 34;
/** Golpes que uma pedra aguenta antes de cair (issue #289). */
export const STONE_HITS = 3;
const STONE_REACH_X = 120;
const STONE_REACH_Y = 150;
/** Pixels por tick (20 ms). */
const STONE_RISE = 9;
const STONE_FALL = 14;

/** Bola chutada: sobe, some no alto e cai onde o jogador está. */
const BALL_RISE = 26;
const BALL_FALL = 24;
const BALL_WARNING_MS = ONE_THOUSAND_MS;
export const METEOR_RADIUS = 90;
const METEOR_DAMAGE = 1.6;
const METEOR_BLAST_MS = FOUR_HUNDRED_MS;

const HEAVY_ROCK = { width: 90, height: 80 } as const;

/** O que muda de tick para tick na arena do Neimito. */
export type NeimitoArenaState = {
  isReady: boolean;
  /** Último estado do jogador: um golpe conta uma vez, não por tick. */
  lastPlayerState: PlayerState;
  meteor: { phase: "rising" | "falling" | "blast"; since: number } | null;
};

export function initNeimitoArena(): NeimitoArenaState {
  return { isReady: false, lastPlayerState: "idle", meteor: null };
}

function buildStone(spot: { x: number; y: number }, y: number) {
  return {
    kind: "floatingStone" as const,
    x: spot.x,
    y,
    width: STONE_WIDTH,
    height: STONE_HEIGHT,
    hits: 0,
    targetY: spot.y + STONE_HEIGHT,
  };
}

function getStones(arena: NpcArena): NpcArenaObject[] {
  return arena.objects.filter(({ kind }) => kind === "floatingStone");
}

export function hasMissingStone(arena: NpcArena): boolean {
  return getStones(arena).length < STONE_SPOTS.length;
}

/** Pisão: as pedras que faltam brotam do chão e sobem até o lugar delas. */
export function raiseStones(arena: NpcArena): void {
  const taken = new Set(getStones(arena).map(({ x }) => x));
  for (const spot of STONE_SPOTS) {
    if (!taken.has(spot.x)) addArenaObject(arena, buildStone(spot, GROUND_Y));
  }
}

/** Mola e pedra já estão no campo quando a luta começa. */
function setupArena(arena: NpcArena): void {
  for (const x of SPRING_XS) {
    addArenaObject(arena, {
      kind: "spring",
      x,
      y: GROUND_Y,
      width: 60,
      height: 30,
    });
  }
  for (const spot of STONE_SPOTS) {
    addArenaObject(arena, buildStone(spot, spot.y + STONE_HEIGHT));
  }
  syncArenaSolids(arena);
}

/**
 * No meio do caminho entre os dois. Colados, ela cai atrás do jogador: em cima
 * dele o prenderia dentro da parede.
 */
export function getHeavyRockX(npcX: number, targetX: number): number {
  const middle = (npcX + targetX) / 2;
  if (Math.abs(middle - targetX) >= HEAVY_ROCK.width) return middle;
  const away = targetX < (BATTLE_LIMITS.minX + BATTLE_LIMITS.maxX) / 2 ? 1 : -1;
  return targetX + away * HEAVY_ROCK.width * 1.5;
}

/** Pedra lançada na fase 2: fica no campo como parede até o fim. */
export function dropHeavyRock(arena: NpcArena, x: number): void {
  addArenaObject(arena, {
    kind: "heavyRock",
    x,
    y: 0,
    ...HEAVY_ROCK,
    targetY: GROUND_Y,
  });
}

/** Conta o golpe do jogador nas pedras ao alcance, menos na que ele pisa. */
function strikeStones(ctx: BehaviorContext, arena: NpcArena): void {
  const { playerX, playerY } = ctx;
  arena.objects = arena.objects.map((object) => {
    if (object.kind !== "floatingStone") return object;
    const top = object.y - object.height;
    const isUnderFeet = Math.abs(top - playerY) < 10;
    const isInReach =
      Math.abs(object.x - playerX) <= STONE_REACH_X &&
      Math.abs(object.y - playerY) <= STONE_REACH_Y;
    if (isUnderFeet || !isInReach) return object;
    const hits = (object.hits ?? 0) + 1;
    if (hits < STONE_HITS) return { ...object, hits };
    return { ...object, hits, targetY: undefined };
  });
}

/** Pedra subindo, parada ou caindo depois de quebrar. */
function moveStone(object: NpcArenaObject): NpcArenaObject[] {
  if (object.kind === "heavyRock") {
    const y = Math.min(object.targetY ?? GROUND_Y, object.y + BALL_FALL);
    return [y === object.y ? object : { ...object, y }];
  }
  if (object.kind !== "floatingStone") return [object];
  if (object.targetY === undefined) {
    const y = object.y + STONE_FALL;
    return y > GROUND_Y + STONE_HEIGHT ? [] : [{ ...object, y }];
  }
  if (object.y === object.targetY) return [object];
  return [{ ...object, y: Math.max(object.targetY, object.y - STONE_RISE) }];
}

export function kickBall(
  ctx: BehaviorContext,
  state: NeimitoArenaState,
  arena: NpcArena,
): void {
  state.meteor = { phase: "rising", since: ctx.now };
  addArenaObject(arena, {
    kind: "meteorBall",
    x: ctx.npc.x,
    y: ctx.npc.y - 40,
    width: 56,
    height: 56,
  });
}

function tickMeteor(
  ctx: BehaviorContext,
  state: NeimitoArenaState,
  arena: NpcArena,
): void {
  const { meteor } = state;
  if (!meteor) return;
  const ball = arena.objects.find(({ kind }) => kind === "meteorBall");
  const move = (y: number) => {
    arena.objects = arena.objects.map((object) =>
      object === ball ? { ...object, y } : object,
    );
  };

  if (meteor.phase === "blast") {
    if (ctx.now - meteor.since < METEOR_BLAST_MS) return;
    removeArenaObjects(arena, "meteorBlast");
    state.meteor = null;
    return;
  }
  if (!ball) {
    state.meteor = null;
    return;
  }

  if (meteor.phase === "rising") {
    if (ball.y > -60) {
      move(ball.y - BALL_RISE);
      return;
    }
    // Fora da tela: a mira trava aqui e o chão marca onde vai cair.
    meteor.phase = "falling";
    meteor.since = ctx.now;
    removeArenaObjects(arena, "meteorBall");
    addArenaObject(arena, { ...ball, x: ctx.targetX, y: -40 });
    addArenaObject(arena, {
      kind: "meteorWarning",
      x: ctx.targetX,
      y: GROUND_Y + 10,
      width: METEOR_RADIUS * 2,
      height: 26,
    });
    return;
  }

  if (ctx.now - meteor.since < BALL_WARNING_MS) return;
  if (ball.y < GROUND_Y) {
    move(Math.min(GROUND_Y, ball.y + BALL_FALL));
    return;
  }
  removeArenaObjects(arena, "meteorBall", "meteorWarning");
  addArenaObject(arena, {
    kind: "meteorBlast",
    x: ball.x,
    y: GROUND_Y + 20,
    width: METEOR_RADIUS * 2,
    height: METEOR_RADIUS * 1.6,
  });
  ctx.playSound?.("explosion");
  if (Math.abs(ctx.targetX - ball.x) <= METEOR_RADIUS) {
    ctx.onMeleeHit(METEOR_DAMAGE);
  }
  state.meteor = { phase: "blast", since: ctx.now };
}

/** Passo do cenário vivo: pedras, golpes nelas e a bola no ar. */
export function tickNeimitoArena(
  ctx: BehaviorContext,
  state: NeimitoArenaState,
): void {
  const arena = getNpcArena(ctx.npc);
  if (!state.isReady) {
    state.isReady = true;
    setupArena(arena);
  }

  const isNewStrike =
    ctx.playerState !== state.lastPlayerState &&
    ALL_PREDICATES.isStrike(ctx.playerState);
  state.lastPlayerState = ctx.playerState;
  if (isNewStrike) strikeStones(ctx, arena);

  arena.objects = arena.objects.flatMap(moveStone);
  syncArenaSolids(arena);
  tickMeteor(ctx, state, arena);
}
