import { AirBubbleConstants } from "@/data/characters/srGuaxinim/airBubble";

export type AirBubbleVisual = {
  x: number;
  y: number;
  phase: "floating" | "exploding";
  /** Tempo na fase atual. */
  ageMs: number;
};

type Point = { x: number; y: number };

function nearest(bubble: Point, enemies: readonly Point[]): Point | null {
  let best: Point | null = null;
  for (const enemy of enemies) {
    const isCloser =
      !best || Math.abs(enemy.x - bubble.x) < Math.abs(best.x - bubble.x);
    if (isCloser) best = enemy;
  }
  return best;
}

/**
 * Um tick da bolha: ela flutua até o inimigo mais próximo, ajustando também a
 * altura, e estoura ao encostar ou no fim da vida. `null` = a explosão acabou.
 */
export function stepAirBubble(
  bubble: AirBubbleVisual,
  enemies: readonly Point[],
): AirBubbleVisual | null {
  const {
    TICK_MS,
    SPEED_PX,
    HIT_PX,
    FLIGHT_HEIGHT_PX,
    LIFETIME_MS,
    EXPLOSION_MS,
  } = AirBubbleConstants;
  const ageMs = bubble.ageMs + TICK_MS;
  if (bubble.phase === "exploding") {
    return ageMs >= EXPLOSION_MS ? null : { ...bubble, ageMs };
  }

  const target = nearest(bubble, enemies);
  if (ageMs >= LIFETIME_MS) return burstAirBubble(bubble);
  if (!target) return { ...bubble, ageMs };

  const dx = target.x - bubble.x;
  const dy = target.y - FLIGHT_HEIGHT_PX - bubble.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= HIT_PX) return burstAirBubble(bubble);
  const step = Math.min(1, SPEED_PX / distance);
  return {
    ...bubble,
    x: bubble.x + dx * step,
    y: bubble.y + dy * step,
    ageMs,
  };
}

/** Estoura agora: contato, fim da vida ou o jogador apertando de novo. */
export function burstAirBubble(bubble: AirBubbleVisual): AirBubbleVisual {
  return { ...bubble, phase: "exploding", ageMs: 0 };
}
