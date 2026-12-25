import assert from "node:assert/strict";
import { test } from "node:test";

import {
  CONTROL_OPACITY_RANGE,
  CONTROL_SCALE_RANGE,
  DEFAULT_TOUCH_CONTROLS_SETTINGS,
  parseTouchControlsSettings,
} from "@/utils/touchControlsSettings";

test("sem dado ou com dado estragado, vale o padrão", () => {
  for (const raw of [null, "{x", "null", '{"opacity":"alta"}']) {
    assert.deepEqual(
      parseTouchControlsSettings(raw),
      DEFAULT_TOUCH_CONTROLS_SETTINGS,
    );
  }
});

test("valor fora da faixa não esconde nem estoura o controle", () => {
  const settings = parseTouchControlsSettings(
    JSON.stringify({ movementScale: 9, buttonsScale: 0, opacity: 0 }),
  );
  assert.equal(settings.movementScale, CONTROL_SCALE_RANGE.max);
  assert.equal(settings.buttonsScale, CONTROL_SCALE_RANGE.min);
  assert.equal(settings.opacity, CONTROL_OPACITY_RANGE.min);
});
