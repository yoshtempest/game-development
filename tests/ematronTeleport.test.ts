import assert from "node:assert/strict";
import { test } from "node:test";
import { teleportToClone } from "@/gameRules/battle/characters/ematron/teleport";

const player = { mode: "battle", x: 200, y: 550, groundY: 550, velY: 0 } as Player;

test("sombra no ar: o Ematron aparece na altura dela, caindo", () => {
  const p = teleportToClone(player, { x: 400, y: 300, direction: "left" }, 550);
  assert.deepEqual([p.x, p.y, p.groundY, p.state], [400, 300, 550, "falling"]);
  assert.equal(p.battleDirection, "left");
});

test("sombra no chão ou numa plataforma: chega parado", () => {
  const p = teleportToClone(player, { x: 400, y: 460, direction: "right" }, 460);
  assert.deepEqual([p.y, p.groundY, p.state], [460, 460, "idle"]);
});
