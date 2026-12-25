import assert from "node:assert/strict";
import { test } from "node:test";

import {
  DEFAULT_TOUCH_CONTROLS_LAYOUT,
  mirrorTouchControlsLayout,
  parseTouchControlsLayout,
} from "@/utils/touchControlsLayout";

test("layout antigo no lugar padrão ganha o arco novo", () => {
  const old = { movement: { x: 6, y: 50 }, actions: { x: 93.5, y: 50 } };
  assert.deepEqual(
    parseTouchControlsLayout(JSON.stringify(old)),
    DEFAULT_TOUCH_CONTROLS_LAYOUT,
  );
});

test("grupo que o jogador já tinha movido leva os três botões junto", () => {
  const old = { movement: { x: 20, y: 70 }, actions: { x: 83.5, y: 60 } };
  const layout = parseTouchControlsLayout(JSON.stringify(old));
  assert.deepEqual(layout.movement, { x: 20, y: 70 });
  assert.deepEqual(layout.confirm, { x: 84, y: 54 });
  assert.deepEqual(layout.cancel, { x: 75, y: 70 });
  assert.deepEqual(layout.dash, { x: 66, y: 84 });
});

test("layout novo volta igual, e inverter duas vezes também", () => {
  const layout = mirrorTouchControlsLayout(DEFAULT_TOUCH_CONTROLS_LAYOUT);
  assert.equal(layout.movement.x, 94);
  assert.deepEqual(parseTouchControlsLayout(JSON.stringify(layout)), layout);
  assert.deepEqual(
    mirrorTouchControlsLayout(layout),
    DEFAULT_TOUCH_CONTROLS_LAYOUT,
  );
});

test("dado estragado cai no padrão", () => {
  assert.deepEqual(
    parseTouchControlsLayout("{x"),
    DEFAULT_TOUCH_CONTROLS_LAYOUT,
  );
});
