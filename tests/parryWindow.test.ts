import assert from "node:assert/strict";
import { test } from "node:test";

import {
  PARRY_WINDOW_MS,
  getParryWindowMs,
} from "@/gameRules/battle/parryWindow";

test("o toque ganha janela maior só contra NPC", () => {
  assert.ok(getParryWindowMs(true, false) > PARRY_WINDOW_MS);
  assert.equal(getParryWindowMs(false, false), PARRY_WINDOW_MS);
  assert.equal(getParryWindowMs(true, true), PARRY_WINDOW_MS);
});
