import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PORTAL_WORLDS,
  getPortalHue,
  getPortalWorldByRoute,
  getPortalWorldRoute,
} from "@/data/scene/portalWorlds";
import { oneScene } from "@/scenes/portalRoom/one/scene";
import { PORTAL_ROOM_EXIT } from "@/scenes/portalRoom/one/position";

test("cada portal tem id, lugar e cor próprios", () => {
  const total = PORTAL_WORLDS.length;
  const unique = (values: unknown[]) => new Set(values).size;
  assert.equal(unique(PORTAL_WORLDS.map((w) => w.id)), total);
  assert.equal(unique(PORTAL_WORLDS.map((w) => `${w.gridX},${w.gridY}`)), total);
  assert.equal(unique(PORTAL_WORLDS.map((_, i) => getPortalHue(i))), total);
});

test("a rota de cada portal leva a ele mesmo", () => {
  for (const world of PORTAL_WORLDS) {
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
