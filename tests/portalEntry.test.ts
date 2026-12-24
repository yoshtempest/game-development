import assert from "node:assert/strict";
import { test } from "node:test";
import { DOOFUS_RICK_SPOTS } from "@/data/scene/doofusRickSpots";
import { planPortalEntry } from "@/gameRules/movement/portalEntry";
import { oneScene as entrance } from "@/scenes/jomasioEntrance/one/scene";
import { oneScene as court } from "@/scenes/footballCourt/one/scene";

const SIDES = [[-1, 0], [1, 0], [0, -1], [0, 1]] as const;

for (const [name, scene, spots] of [
  ["entrada", entrance, DOOFUS_RICK_SPOTS.jomasioEntrance],
  ["quadra", court, DOOFUS_RICK_SPOTS.footballCourt],
] as const) {
  test(`${name}: de todo lado do Rick há portal e caminho livre`, () => {
    for (const { gridX, gridY } of spots) {
      const caster = { x: gridX, y: gridY };
      let tried = 0;
      for (const [dx, dy] of SIDES) {
        const player = { x: gridX + dx, y: gridY + dy };
        if (scene.map[player.y]?.[player.x] !== 0) continue;
        tried++;
        const blocked = scene.tiles ?? [];
        const plan = planPortalEntry({
          map: scene.map, heightMap: scene.heightMap, caster, player, blocked,
        });
        assert.ok(plan, `${gridX},${gridY} vindo de ${player.x},${player.y}`);
        assert.equal(Math.abs(plan.portal.x - caster.x) + Math.abs(plan.portal.y - caster.y), 1);
        assert.ok(plan.path.length <= 4, `volta longa em ${gridX},${gridY}`);
        let at = player;
        for (const step of plan.path) {
          assert.equal(Math.abs(step.x - at.x) + Math.abs(step.y - at.y), 1);
          assert.equal(scene.map[step.y]?.[step.x], 0);
          assert.notDeepEqual([step.x, step.y], [caster.x, caster.y]);
          assert.ok(!blocked.some((b) => b.x === step.x && b.y === step.y));
          at = step;
        }
        assert.deepEqual([at.x, at.y], [plan.portal.x, plan.portal.y]);
      }
      assert.ok(tried > 0);
    }
  });
}

test("lado atrás de parede perde para o de cima", () => {
  const map = [
    [0, 0, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [1, 1, 1, 1, 1],
  ];
  const plan = planPortalEntry({ map, caster: { x: 2, y: 2 }, player: { x: 3, y: 2 } });
  assert.deepEqual(plan?.portal, { x: 2, y: 1 });
});

test("prefere o lado; sem lugar devolve null", () => {
  const open = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0]);
  const caster = { x: 2, y: 2 };
  assert.equal(planPortalEntry({ map: open, caster, player: { x: 2, y: 3 } })?.portal.y, 2);
  assert.deepEqual(planPortalEntry({ map: open, caster, player: { x: 1, y: 2 } })?.portal, { x: 3, y: 2 });
  assert.equal(planPortalEntry({ map: [[0, 0]], caster: { x: 1, y: 0 }, player: { x: 0, y: 0 } }), null);
});
