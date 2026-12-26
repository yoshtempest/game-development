import assert from "node:assert/strict";
import { test } from "node:test";
import { PROFESSOR_ROOM_CHAIRS, professorRoom } from "@/maps/professorRoom/one";
import { PROFESSOR_ROOM_SCENES } from "@/scenes/professorRoom";
import { professorRoomOneNpcs } from "@/scenes/professorRoom/one/npcs";
import { getProfessorRoomOneInitialPosition } from "@/scenes/professorRoom/one/position";
import { professorRoomOneTiles } from "@/scenes/professorRoom/one/tiles";
import { jailsonOneTiles } from "@/scenes/hall/jailson-one/tiles";
import {
  GUARD_BATTLE_ROUTES,
  HALL_ROUTES,
  PROFESSOR_ROOM_ROUTES,
} from "@/scenes/shared/routes";

test("sala dos professores: mapa, NPCs, cadeiras e saída são alcançáveis", () => {
  const scene = PROFESSOR_ROOM_SCENES.one;
  assert.ok(scene);
  assert.equal(professorRoom.length, 14);
  assert.ok(professorRoom.every((row) => row.length === 21));

  const spawn = getProfessorRoomOneInitialPosition();
  assert.equal(professorRoom[spawn.y]?.[spawn.x], 0);

  const seen = new Set<string>();
  const queue = [{ x: spawn.x, y: spawn.y }];
  while (queue.length) {
    const { x, y } = queue.pop()!;
    if (professorRoom[y]?.[x] !== 0 || seen.has(`${x},${y}`)) continue;
    seen.add(`${x},${y}`);
    queue.push({ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 });
  }

  assert.ok(professorRoomOneTiles.length > 0);
  const dummyPlayer: ExplorePosition = { x: spawn.x, y: spawn.y, direction: "up" };
  for (const tile of professorRoomOneTiles) {
    assert.equal(tile.getRoute(dummyPlayer, [], []), HALL_ROUTES.JAILSON_ONE);
    assert.ok(
      seen.has(`${tile.x},${tile.y}`),
      `saída ${tile.x},${tile.y} fora de alcance`,
    );
  }

  const targets = [
    ...professorRoomOneNpcs.map(({ gridX, gridY }) => ({ x: gridX, y: gridY })),
    ...PROFESSOR_ROOM_CHAIRS,
  ];
  for (const { x, y } of targets) {
    const isNear = [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ].some(([nx, ny]) => seen.has(`${nx},${ny}`));
    assert.ok(isNear, `${x},${y} fora de alcance`);
  }

  for (const npc of professorRoomOneNpcs) {
    assert.equal(professorRoom[npc.gridY]?.[npc.gridX], 2);
  }
});

test("porta da sala dos professores exige apenas derrotar o vigiaJoao", () => {
  const door = jailsonOneTiles.find((tile) => tile.x === 15 && tile.y === 8);
  assert.ok(door?.getRoute);

  const dummyPlayer: ExplorePosition = { x: 15, y: 8, direction: "right" };
  assert.equal(door.getRoute(dummyPlayer, [], []), GUARD_BATTLE_ROUTES.JOAO);
  assert.equal(
    door.getRoute(dummyPlayer, [], ["vigiaJoao"]),
    PROFESSOR_ROOM_ROUTES.ONE,
  );
});
