import assert from "node:assert/strict";
import { test } from "node:test";
import { CAT_MIND_ROUTE } from "@/data/scene/citadel";
import { TRAVEL_PLACES } from "@/data/scene/travelPlaces";
import {
  findTravelPlace,
  getDestinations,
  isInsideCitadel,
  recordVisit,
  seedVisitedPlaces,
} from "@/gameRules/travel/visitedPlaces";

test("cada lugar tem id próprio e é achado pela própria rota", () => {
  const ids = TRAVEL_PLACES.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  for (const { id, routes } of TRAVEL_PLACES) {
    for (const route of routes) assert.equal(findTravelPlace(route)?.id, id);
  }
});

test("luta, menu, entrada do colégio e mente do gato não são destino", () => {
  for (const route of [
    "/battle/goat", "/cantina/battle", "/pcroom/battle/one", "/home", "/training",
    "/jomasioentrance/one", CAT_MIND_ROUTE,
  ]) {
    assert.equal(findTravelPlace(route), undefined, route);
  }
});

test("o lugar guarda a última variante, e o atual sai da lista", () => {
  let visited = recordVisit({}, "/cantina/one");
  visited = recordVisit(visited, "/cantina/two");
  assert.equal(recordVisit(visited, "/cantina/two"), visited);
  visited = recordVisit(visited, "/library/secret-passage");
  visited = recordVisit(visited, "/mundo/jibaro");
  assert.deepEqual(
    getDestinations(visited, "/mundo/jibaro").map(({ route }) => route),
    ["/library/secret-passage", "/cantina/two"],
  );
});

test("save antigo já começa com as regiões exploradas", () => {
  assert.deepEqual(Object.values(seedVisitedPlaces(["barragem", "hall", "???"])), [
    "/barragem/one", "/hall/center-one",
  ]);
});

test("o pântano e a mente do gato contam como dentro da Cidadela", () => {
  for (const route of ["/mundo/rick-and-morty", "/mundo/toxico", CAT_MIND_ROUTE]) {
    assert.equal(isInsideCitadel(route), true, route);
  }
  assert.equal(isInsideCitadel("/portalroom/one"), false);
  assert.equal(isInsideCitadel("/mundo/jibaro"), false);
});
