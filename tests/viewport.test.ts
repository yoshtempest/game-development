import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { toGamePoint } from "@/utils/viewport";

function setScreen(innerWidth: number, innerHeight: number) {
  Object.assign(globalThis, { window: { innerWidth, innerHeight } });
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, "window");
});

test("em paisagem o ponto não muda", () => {
  setScreen(800, 360);
  assert.deepEqual(toGamePoint(100, 50), { x: 100, y: 50 });
});

test("em retrato, a direita do jogo é o lado de baixo da tela", () => {
  setScreen(360, 800);
  const from = toGamePoint(180, 400);
  const to = toGamePoint(180, 430);
  assert.deepEqual({ x: to.x - from.x, y: to.y - from.y }, { x: 30, y: 0 });
  // O canto superior esquerdo do jogo fica no canto superior direito da tela.
  assert.deepEqual(toGamePoint(360, 0), { x: 0, y: 0 });
});
