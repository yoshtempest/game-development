import assert from "node:assert/strict";
import { test } from "node:test";

import {
  isPredicting,
  MAX_PREDICTION_MS,
  measureVelocity,
  PREDICTION_EXPIRES_MS,
  predictPosition,
} from "@/gameRules/battle/net/prediction";

const first = { x: 100, y: 0, at: 0 };
const second = { x: 150, y: 0, at: 100 };

test("previsão segue a velocidade medida e respeita o teto", () => {
  const velocity = measureVelocity(first, second);
  assert.equal(velocity.x, 0.5);
  assert.equal(predictPosition(second, velocity, 140).x, 170);
  assert.equal(
    predictPosition(second, velocity, 220).x,
    150 + 0.5 * MAX_PREDICTION_MS,
  );
});

test("sem pacote novo, volta ao último ponto real e para", () => {
  const velocity = measureVelocity(first, second);
  const late = second.at + PREDICTION_EXPIRES_MS;
  assert.equal(predictPosition(second, velocity, late).x, 150);
  assert.equal(isPredicting(second, velocity, late), false);
  assert.equal(isPredicting(second, velocity, late - 1), true);
});

test("teleporte e primeiro pacote não geram velocidade", () => {
  assert.deepEqual(measureVelocity(null, first), { x: 0, y: 0 });
  assert.equal(measureVelocity(first, { x: 900, y: 0, at: 100 }).x, 0);
});
