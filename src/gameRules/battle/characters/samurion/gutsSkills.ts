import {
  GRAN_REY_CERO_FADE_OUT_MS,
  GRAN_REY_CERO_MAX_TICKS,
  GRAN_REY_CERO_TICK_MS,
  GRAN_REY_CERO_TRAVEL_MS,
} from "@/data/characters/marshadow/granReyCero";
import {
  GUTS_POSE_MS,
  GutsConstants as C,
} from "@/data/characters/samurion/guts";
import {
  granReyCeroDistance,
  granReyCeroHits,
} from "@/gameRules/battle/characters/marshadow/granReyCero";
import { clampX } from "@/gameRules/movement/clampX";

export type GutsEnemy = { id: string; x: number; y: number };

/** Corte do airSlash em voo. */
export type GutsSlash = {
  id: number;
  originX: number;
  /** Ponta do corte. */
  x: number;
  /** Pés de quem lançou: a altura em que o corte acerta. */
  y: number;
  dir: 1 | -1;
  /** Tempo correndo sem alvo e rastejando encostado em alguém. */
  travelMs: number;
  creepMs: number;
  /** Tempo encostado desde a última instância de dano. */
  sinceHitMs: number;
  hits: number;
  /** Só desvanece: não anda nem machuca mais. `null` = ainda ativo. */
  fadeLeftMs: number | null;
};

const GUTS_STATES: ReadonlySet<string> = new Set(Object.keys(GUTS_POSE_MS));

export function isGutsState(state: PlayerState): state is PlayerGutsState {
  return GUTS_STATES.has(state);
}

export function createGutsSlash(
  id: number,
  x: number,
  y: number,
  dir: 1 | -1,
): GutsSlash {
  return {
    id,
    originX: x,
    x,
    y,
    dir,
    travelMs: 0,
    creepMs: 0,
    sinceHitMs: 0,
    hits: 0,
    fadeLeftMs: null,
  };
}

export function getSlashTargets(
  slash: GutsSlash,
  enemies: readonly GutsEnemy[],
): GutsEnemy[] {
  return enemies.filter((e) => granReyCeroHits(slash.x, slash.y, e.x, e.y));
}

/**
 * Um tick do corte, com a regra do Gran Rey Cero: corre sem alvo, rasteja
 * encostado em alguém ferindo a cada `GRAN_REY_CERO_TICK_MS`, e desvanece ao
 * fechar as instâncias ou o percurso. `slash: null` = saiu de cena.
 */
export function stepSlash(
  slash: GutsSlash,
  touching: boolean,
): { slash: GutsSlash | null; strikes: boolean } {
  if (slash.fadeLeftMs !== null) {
    const fadeLeftMs = slash.fadeLeftMs - C.TICK_MS;
    return {
      slash: fadeLeftMs > 0 ? { ...slash, fadeLeftMs } : null,
      strikes: false,
    };
  }

  const travelMs = slash.travelMs + (touching ? 0 : C.TICK_MS);
  const creepMs = slash.creepMs + (touching ? C.TICK_MS : 0);
  const elapsed = touching ? slash.sinceHitMs + C.TICK_MS : 0;
  const strikes = elapsed >= GRAN_REY_CERO_TICK_MS;
  const hits = slash.hits + (strikes ? 1 : 0);
  const done =
    hits >= GRAN_REY_CERO_MAX_TICKS || travelMs >= GRAN_REY_CERO_TRAVEL_MS;

  return {
    strikes,
    slash: {
      ...slash,
      travelMs,
      creepMs,
      hits,
      sinceHitMs: strikes ? elapsed - GRAN_REY_CERO_TICK_MS : elapsed,
      x: slash.originX + slash.dir * granReyCeroDistance(travelMs, creepMs),
      fadeLeftMs: done ? GRAN_REY_CERO_FADE_OUT_MS : null,
    },
  };
}

export function getNearestGutsTarget(
  x: number,
  enemies: readonly GutsEnemy[],
): GutsEnemy | null {
  return enemies.reduce<GutsEnemy | null>(
    (best, enemy) =>
      !best || Math.abs(enemy.x - x) < Math.abs(best.x - x) ? enemy : best,
    null,
  );
}

/** Para que lado olhar para encarar `targetX`. */
export function getFacing(fromX: number, targetX: number): 1 | -1 {
  return targetX < fromX ? -1 : 1;
}

/** Avanço da investida neste tick, sem passar do inimigo. */
export function getLungeX(x: number, dir: 1 | -1, enemyX: number): number {
  const gap = Math.max(0, (enemyX - x) * dir);
  return clampX(x + dir * Math.min(C.DASH_LUNGE_PX, gap));
}

/**
 * Ponto nas costas do inimigo: do outro lado dele, no sentido da investida. O
 * sentido é o do começo do golpe e não a posição atual, que com o inimigo
 * colado já pode ter se invertido.
 */
export function getBehindEnemyX(dir: 1 | -1, enemyX: number): number {
  return clampX(enemyX + dir * C.DASH_BEHIND_PX);
}
