import assert from "node:assert/strict";
import { test } from "node:test";

import {
  JOYSTICK_DEADZONE_RATIO,
  getDirsFromOffset,
  type JoystickDir,
} from "@/components/Game/Controls/Movement/Joystick/joystickMath";
import { isInFloatingArea } from "@/components/Game/Controls/Movement/Joystick/floatingArea";

/** Curso do joystick (px) em telas de 667 a 1920 px de largura. */
const RADII = [18, 22, 25, 34, 50];

test("meio curso já dá direção em qualquer tamanho de tela", () => {
  for (const radius of RADII) {
    const dirs = getDirsFromOffset(
      radius / 2,
      0,
      { deadzone: radius * JOYSTICK_DEADZONE_RATIO },
    );
    assert.deepEqual([...dirs], ["right"]);
  }
});

test("dedo parado no centro não anda", () => {
  for (const radius of RADII) {
    const dirs = getDirsFromOffset(
      radius * 0.15,
      radius * 0.15,
      { deadzone: radius * JOYSTICK_DEADZONE_RATIO },
    );
    assert.equal(dirs.size, 0);
  }
});

/** Direções com o dedo no fim do curso, no ângulo dado (0° = direita, 90° = baixo). */
function dirsAt(degrees: number, active?: ReadonlySet<JoystickDir>) {
  const rad = (degrees * Math.PI) / 180;
  const dirs = getDirsFromOffset(Math.cos(rad) * 20, Math.sin(rad) * 20, {
    deadzone: 5,
    active,
  });
  return [...dirs].sort();
}

test("todo ângulo dá direção, e a diagonal tem o mesmo espaço das retas", () => {
  let diagonals = 0;
  for (let degrees = 0; degrees < 360; degrees++) {
    const dirs = dirsAt(degrees);
    assert.notEqual(dirs.length, 0, `${degrees}° sem direção`);
    if (dirs.length === 2) diagonals++;
  }
  assert.ok(Math.abs(diagonals - 180) <= 4, `${diagonals}° de diagonal`);
});

test("tremer na borda de uma direção não a solta", () => {
  assert.deepEqual(dirsAt(20), ["right"]);
  assert.deepEqual(dirsAt(20, new Set(["right", "down"])), ["down", "right"]);
});

test("na batalha, andar torto não pula e meio curso não agacha", () => {
  const guard = { deadzone: 5, verticalGuardRadius: 20 };
  // 27° acima da horizontal: fora da batalha seria diagonal.
  assert.deepEqual([...getDirsFromOffset(18, -9, guard)], ["right"]);
  assert.equal(getDirsFromOffset(0, 10, guard).size, 0);
  assert.deepEqual([...getDirsFromOffset(0, 14, guard)], ["down"]);
  assert.deepEqual([...getDirsFromOffset(14, -14, guard)], ["up", "right"]);
});

test("o joystick flutuante nasce só no lado dele e abaixo do topo", () => {
  const viewport = { width: 800, height: 360 };
  assert.ok(isInFloatingArea({ x: 200, y: 200 }, viewport, "left"));
  assert.ok(!isInFloatingArea({ x: 600, y: 200 }, viewport, "left"));
  assert.ok(isInFloatingArea({ x: 600, y: 200 }, viewport, "right"));
  assert.ok(!isInFloatingArea({ x: 200, y: 40 }, viewport, "left"));
});
