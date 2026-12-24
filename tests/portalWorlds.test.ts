import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PORTAL_WORLDS,
  getPortalHue,
  getPortalWorldByRoute,
  getPortalWorldRoute,
} from "@/data/scene/portalWorlds";
import { getNpcLevel } from "@/data/npc/levels";
import { oneScene } from "@/scenes/portalRoom/one/scene";
import { PORTAL_ROOM_EXIT } from "@/scenes/portalRoom/one/position";

test("doze portais, cada um com lugar, cor e chefe próprios", () => {
  assert.equal(PORTAL_WORLDS.length, 12);
  const unique = (values: unknown[]) => new Set(values).size;
  assert.equal(unique(PORTAL_WORLDS.map((w) => `${w.gridX},${w.gridY}`)), 12);
  assert.equal(unique(PORTAL_WORLDS.map((w) => w.npcType)), 12);
  assert.equal(unique(PORTAL_WORLDS.map((_, i) => getPortalHue(i))), 12);
});

test("portal nunca leva a um chefe mais fraco que a trava dele", () => {
  for (const world of PORTAL_WORLDS) {
    assert.ok(getNpcLevel(world.npcType) >= world.minLevel, world.id);
    assert.equal(getPortalWorldByRoute(getPortalWorldRoute(world.id)), world);
  }
});

test("dá para chegar a todos os portais e à saída", () => {
  const { map } = oneScene;
  const seen = new Set<string>();
  const queue = [{ x: 8, y: 9 }];
  for (let spot = queue.pop(); spot; spot = queue.pop()) {
    const key = `${spot.x},${spot.y}`;
    if (seen.has(key) || map[spot.y]?.[spot.x] !== 0) continue;
    seen.add(key);
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) {
      queue.push({ x: spot.x + dx, y: spot.y + dy });
    }
  }
  assert.ok(seen.has(`${PORTAL_ROOM_EXIT.x},${PORTAL_ROOM_EXIT.y}`));
  for (const world of PORTAL_WORLDS) {
    assert.ok(seen.has(`${world.gridX},${world.gridY + 1}`) || seen.has(`${world.gridX},${world.gridY - 1}`), world.id);
  }
});
