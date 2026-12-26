import assert from "node:assert/strict";
import { test } from "node:test";
import { MAP_GRID_COLS, MAP_GRID_ROWS } from "@/data/grid";
import { NEW_PLACES, getNewPlace } from "@/data/scene/newPlaces";
import {
  NEW_PLACE_EXIT,
  createNewPlaceScene,
  getNewPlaceDoors,
} from "@/scenes/newPlace";

test("cada lugar novo tem URL própria e cita a issue que o pediu", () => {
  const paths = NEW_PLACES.map(({ path }) => path);
  assert.equal(new Set(paths).size, paths.length);
  for (const place of NEW_PLACES) {
    assert.match(place.path, /^\/[\w/-]+$/);
    assert.ok(place.issues.length > 0, place.path);
  }
});

test("todo lugar interno tem uma passagem no lugar de fora", () => {
  for (const place of NEW_PLACES) {
    if (!place.parent || place.hasNoDoor) continue;
    assert.ok(getNewPlace(place.parent), `${place.path}: pai não existe`);
    const doors = getNewPlaceDoors(place.parent);
    assert.ok(
      doors.some((door) => door.place.path === place.path),
      `${place.path}: sem passagem em ${place.parent}`,
    );
  }
});

test("lugar novo não tem parede e o jogador não nasce numa passagem", () => {
  for (const place of NEW_PLACES) {
    const scene = createNewPlaceScene(place, "/home");
    assert.equal(scene.map.length, MAP_GRID_ROWS);
    assert.ok(
      scene.map.every(
        (row) => row.length === MAP_GRID_COLS && row.every((tile) => tile === 0),
      ),
    );
    const spots = [NEW_PLACE_EXIT, ...getNewPlaceDoors(place.path)];
    const keys = spots.map(({ x, y }) => `${x},${y}`);
    assert.equal(new Set(keys).size, keys.length);
    assert.ok(!keys.includes("8,9"));
  }
});
