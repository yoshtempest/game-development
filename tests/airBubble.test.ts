import assert from "node:assert/strict";
import { test } from "node:test";
import { AirBubbleConstants } from "@/data/characters/srGuaxinim/airBubble";
import {
  burstAirBubble,
  stepAirBubble,
  type AirBubbleVisual,
} from "@/gameRules/battle/characters/srGuaxinim/airBubble";

const START: AirBubbleVisual = { x: 200, y: 480, phase: "floating", ageMs: 0 };

function runUntilBurst(enemies: { x: number; y: number }[]) {
  let bubble: AirBubbleVisual | null = START;
  let ticks = 0;
  while (bubble?.phase === "floating") {
    bubble = stepAirBubble(bubble, enemies);
    ticks += 1;
  }
  return { bubble, ticks };
}

test("bolha vai até o inimigo mais próximo e estoura ao encostar", () => {
  const { bubble } = runUntilBurst([
    { x: 900, y: 550 },
    { x: 400, y: 550 },
  ]);
  assert.ok(bubble && Math.abs(bubble.x - 400) <= AirBubbleConstants.HIT_PX);
});

test("sem alcançar ninguém, estoura no fim da vida", () => {
  const { ticks } = runUntilBurst([]);
  assert.equal(
    ticks,
    AirBubbleConstants.LIFETIME_MS / AirBubbleConstants.TICK_MS,
  );
});

test("a explosão some depois da animação", () => {
  let bubble: AirBubbleVisual | null = burstAirBubble(START);
  for (let ms = 0; ms < AirBubbleConstants.EXPLOSION_MS; ms += 20) {
    bubble = bubble && stepAirBubble(bubble, []);
  }
  assert.equal(bubble, null);
});
