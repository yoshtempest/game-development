import assert from "node:assert/strict";
import { test } from "node:test";

import {
  COUNTER_GRACE_MS,
  isCounterReady,
} from "@/gameRules/battle/counterWindow";

const RELEASED_AT = 10_000;
const idle = { state: "idle", y: 100, groundY: 100 } as const;

test("atacar logo após soltar o bloqueio ainda é contra-ataque", () => {
  const now = RELEASED_AT + COUNTER_GRACE_MS;
  assert.ok(isCounterReady(idle, RELEASED_AT, now));
  assert.ok(isCounterReady({ ...idle, state: "walk" }, RELEASED_AT, now));
});

test("depois da folga, no ar ou atordoado não é", () => {
  const now = RELEASED_AT + 50;
  assert.ok(
    !isCounterReady(idle, RELEASED_AT, RELEASED_AT + COUNTER_GRACE_MS + 1),
  );
  assert.ok(!isCounterReady({ ...idle, y: 60 }, RELEASED_AT, now));
  assert.ok(!isCounterReady({ ...idle, state: "stun" }, RELEASED_AT, now));
});
