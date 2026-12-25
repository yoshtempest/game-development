import { AirBubbleConstants } from "@/data/characters/srGuaxinim/airBubble";
import { StrayCatConstants } from "@/data/characters/srGuaxinim/strayCat";
import { burstAirBubble, type AirBubbleVisual } from "./airBubble";

type Point = { x: number; y: number };
export type StrayCatEnemy = Point & { id: string };

export type StrayCatBubble = AirBubbleVisual & {
  id: number;
  forward: 1 | -1;
  /** Inimigo que ela persegue; se ele cair, passa para o mais próximo. */
  targetId: string | null;
};

export type StrayCatCast = {
  ageMs: number;
  bubbles: readonly StrayCatBubble[];
};

const { TICK_MS, BUBBLES, FIRST_BUBBLE_MS, BUBBLE_INTERVAL_MS } =
  StrayCatConstants;

const LAST_BUBBLE_MS = FIRST_BUBBLE_MS + (BUBBLES - 1) * BUBBLE_INTERVAL_MS;

/** Poses em que a Killer Queen vem atrás dele no sprite. */
const QUEEN_BEHIND_STATES: ReadonlySet<PlayerState> = new Set<PlayerState>([
  "preRun",
  "run",
  "preJump",
  "jump",
  "falling",
]);

/** De onde a bolha sai agora: a barriga do stand que está no sprite dele. */
export function getStrayCatBelly(
  player: Pick<Player, "x" | "y" | "state" | "battleDirection">,
): Point & { forward: 1 | -1 } {
  const forward = player.battleDirection === "left" ? -1 : 1;
  const offset = QUEEN_BEHIND_STATES.has(player.state)
    ? StrayCatConstants.BELLY_BEHIND_PX
    : StrayCatConstants.BELLY_FRONT_PX;
  return {
    x: player.x + forward * offset,
    y: player.y - StrayCatConstants.BELLY_HEIGHT_PX,
    forward,
  };
}

type Belly = ReturnType<typeof getStrayCatBelly>;

function byDistance(from: Point, enemies: readonly StrayCatEnemy[]) {
  return [...enemies].sort(
    (a, b) => Math.abs(a.x - from.x) - Math.abs(b.x - from.x),
  );
}

/** Cada bolha mira um inimigo; com menos de três, elas repetem o alvo. */
function releaseBubble(
  belly: Belly,
  id: number,
  enemies: readonly StrayCatEnemy[],
): StrayCatBubble {
  const targets = byDistance(belly, enemies);
  return {
    ...belly,
    id,
    phase: "floating",
    ageMs: 0,
    targetId: targets[id % targets.length]?.id ?? null,
  };
}

function stepBubble(
  bubble: StrayCatBubble,
  enemies: readonly StrayCatEnemy[],
): StrayCatBubble | null {
  const ageMs = bubble.ageMs + TICK_MS;
  if (bubble.phase === "exploding") {
    return ageMs >= AirBubbleConstants.EXPLOSION_MS
      ? null
      : { ...bubble, ageMs };
  }

  const distanceTo = (enemy: Point) => ({
    dx: enemy.x - bubble.x,
    dy: enemy.y - AirBubbleConstants.FLIGHT_HEIGHT_PX - bubble.y,
  });
  // Estoura em quem estiver no caminho, não só em quem ela persegue.
  const hasTouched = enemies.some((enemy) => {
    const { dx, dy } = distanceTo(enemy);
    return Math.hypot(dx, dy) <= StrayCatConstants.HIT_PX;
  });
  if (hasTouched || ageMs >= StrayCatConstants.LIFETIME_MS) {
    return { ...bubble, ...burstAirBubble(bubble) };
  }

  const target =
    enemies.find((enemy) => enemy.id === bubble.targetId) ??
    byDistance(bubble, enemies)[0];
  if (!target) {
    const x = bubble.x + bubble.forward * StrayCatConstants.SPEED_PX;
    return { ...bubble, x, ageMs };
  }
  const { dx, dy } = distanceTo(target);
  const step = Math.min(1, StrayCatConstants.SPEED_PX / Math.hypot(dx, dy));
  return {
    ...bubble,
    x: bubble.x + dx * step,
    y: bubble.y + dy * step,
    ageMs,
    targetId: target.id,
  };
}

/**
 * Um tick da Stray Cat: solta as bolhas na hora de cada uma e move as que já
 * saíram. `bursts` são as que estouraram agora, cada uma com o próprio dano;
 * `cast` nulo = acabou.
 */
export function stepStrayCat(
  cast: StrayCatCast,
  belly: Belly,
  enemies: readonly StrayCatEnemy[],
): { cast: StrayCatCast | null; bursts: readonly Point[] } {
  const ageMs = cast.ageMs + TICK_MS;
  const bubbles: StrayCatBubble[] = [];
  const bursts: Point[] = [];

  for (const bubble of cast.bubbles) {
    const next = stepBubble(bubble, enemies);
    if (!next) continue;
    bubbles.push(next);
    if (next.phase === "exploding" && bubble.phase === "floating") {
      bursts.push({ x: next.x, y: next.y });
    }
  }
  for (let id = 0; id < BUBBLES; id += 1) {
    const releaseAt = FIRST_BUBBLE_MS + id * BUBBLE_INTERVAL_MS;
    if (cast.ageMs < releaseAt && ageMs >= releaseAt) {
      bubbles.push(releaseBubble(belly, id, enemies));
    }
  }

  const isOver = ageMs >= LAST_BUBBLE_MS && bubbles.length === 0;
  return { cast: isOver ? null : { ageMs, bubbles }, bursts };
}
