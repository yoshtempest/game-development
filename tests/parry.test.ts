import assert from "node:assert/strict";
import { test } from "node:test";

import {
  PARRY_REARM_MS,
  PARRY_WINDOW_MS,
  PERFECT_PARRY_WINDOW_MS,
  createParryTaps,
  getParryGrade,
  getParryTapAge,
  getParryWindowMs,
  registerParryTap,
} from "@/gameRules/battle/parry";

test("o toque ganha janela maior só contra NPC", () => {
  assert.ok(getParryWindowMs(true, false) > PARRY_WINDOW_MS);
  assert.equal(getParryWindowMs(true, true), getParryWindowMs(false, true));
});

test("só o toque para longe de quem ataca conta", () => {
  const taps = createParryTaps();
  registerParryTap(taps, "right", 1000);
  // Atacante à esquerda: direita é para longe.
  assert.equal(getParryTapAge(taps, 500, 460, 1030), 30);
  // Atacante à direita: direita é ir para cima dele.
  assert.equal(getParryTapAge(taps, 500, 540, 1030), 1030);
});

test("colado no atacante, ou sem saber de onde veio, os dois lados valem", () => {
  const taps = createParryTaps();
  registerParryTap(taps, "left", 1000);
  assert.equal(getParryTapAge(taps, 500, 495, 1030), 30);
  assert.equal(getParryTapAge(taps, 500, undefined, 1030), 30);
});

test("martelar a direção não abre janela nova; a outra direção segue livre", () => {
  const taps = createParryTaps();
  registerParryTap(taps, "right", 1000);
  registerParryTap(taps, "right", 1000 + PARRY_REARM_MS - 1);
  assert.equal(taps.right, 1000);
  registerParryTap(taps, "left", 1100);
  assert.equal(taps.left, 1100);
  registerParryTap(taps, "right", 1000 + PARRY_REARM_MS);
  assert.equal(taps.right, 1000 + PARRY_REARM_MS);
});

test("em cima da hora é perfeito; no duelo não há perfeito", () => {
  assert.equal(getParryGrade(PERFECT_PARRY_WINDOW_MS, false, false), "perfect");
  assert.equal(getParryGrade(PARRY_WINDOW_MS, false, false), "parry");
  assert.equal(getParryGrade(PARRY_WINDOW_MS + 1, false, false), null);
  assert.equal(getParryGrade(0, false, true), "parry");
});
