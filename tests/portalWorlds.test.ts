import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PORTAL_WORLDS,
  getPortalHue,
} from "@/data/scene/portalWorlds";
import {
  CHIEF_WORLD_IDS,
  getWorldBattleRoute,
  getWorldFlag,
} from "@/data/scene/worldChiefs";
import { ROUTE_TO_BATTLE_KEY } from "@/data/battle/config";
import { WORLD_TALKS } from "@/data/dialogues/worlds";
import { FLAGS } from "@/data/flags";
import { QUESTS } from "@/data/quests";
import { getNewPlace } from "@/data/scene/newPlaces";
import { PORTAL_ROOM_ROUTES } from "@/scenes/shared/routes";
import { oneScene } from "@/scenes/portalRoom/one/scene";
import { PORTAL_ROOM_EXIT } from "@/scenes/portalRoom/one/position";

test("cada portal tem id, lugar e cor próprios", () => {
  const total = PORTAL_WORLDS.length;
  const unique = (values: unknown[]) => new Set(values).size;
  assert.equal(unique(PORTAL_WORLDS.map((w) => w.id)), total);
  assert.equal(unique(PORTAL_WORLDS.map((w) => `${w.gridX},${w.gridY}`)), total);
  assert.equal(unique(PORTAL_WORLDS.map((_, i) => getPortalHue(i))), total);
});

test("cada portal leva a um mapa, e a saída do mapa volta à sala", () => {
  for (const world of PORTAL_WORLDS) {
    const place = getNewPlace(world.path);
    assert.ok(place, `${world.id} sem mapa`);
    assert.equal(place.entrance, PORTAL_ROOM_ROUTES.ONE, world.id);
  }
});

test("todo mundo tem chefe, conversa, missão e flag, menos a Cidadela", () => {
  assert.deepEqual(
    PORTAL_WORLDS.map(({ id }) => id).filter((id) => id !== "rickAndMorty"),
    CHIEF_WORLD_IDS,
  );
  for (const id of CHIEF_WORLD_IDS) {
    assert.ok(WORLD_TALKS[id].challenge.length > 0, id);
    assert.equal(QUESTS[getWorldFlag(id)].id, getWorldFlag(id));
    assert.ok(getWorldFlag(id) in FLAGS, id);
    assert.ok(ROUTE_TO_BATTLE_KEY[getWorldBattleRoute(id)], id);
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
