import assert from "node:assert/strict";
import { test } from "node:test";

import {
  JOYSTICK_DEADZONE_RATIO,
  getDirsFromOffset,
} from "@/components/Game/Controls/Movement/Joystick/joystickMath";

/** Curso do joystick (px) em telas de 667 a 1920 px de largura. */
const RADII = [18, 22, 25, 34, 50];

test("meio curso já dá direção em qualquer tamanho de tela", () => {
  for (const radius of RADII) {
    const dirs = getDirsFromOffset(
      radius / 2,
      0,
      radius * JOYSTICK_DEADZONE_RATIO,
    );
    assert.deepEqual([...dirs], ["right"]);
  }
});

test("dedo parado no centro não anda", () => {
  for (const radius of RADII) {
    const dirs = getDirsFromOffset(
      radius * 0.2,
      radius * 0.2,
      radius * JOYSTICK_DEADZONE_RATIO,
    );
    assert.equal(dirs.size, 0);
  }
});
