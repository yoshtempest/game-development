import assert from "node:assert/strict";
import { test } from "node:test";

import { ROUTE_TO_BATTLE_KEY } from "@/data/battle/config";
import { canResumeAt, getRouteToSave } from "@/gameRules/home/resumeRoute";

test("a Home nunca retoma uma luta, nem o treino", () => {
  for (const route of Object.keys(ROUTE_TO_BATTLE_KEY)) {
    assert.equal(canResumeAt(route), false, route);
  }
  assert.equal(canResumeAt("/battle/tester/goat"), false);
});

test("a Home retoma as cenas e recusa ela mesma", () => {
  assert.equal(canResumeAt("/cantina/two"), true);
  assert.equal(canResumeAt("/bocaina/loja"), true);
  for (const route of ["/", "/home", "/combatTutorial", "/replay/1"]) {
    assert.equal(canResumeAt(route), false, route);
  }
});

test("durante a luta o save guarda a cena de antes", () => {
  assert.equal(getRouteToSave("/training", "/hall/one"), "/hall/one");
  assert.equal(getRouteToSave("/cantina/battle", "/cantina/two"), "/cantina/two");
  assert.equal(getRouteToSave("/cantina/one", "/hall/one"), "/cantina/one");
  assert.equal(getRouteToSave("/training"), "/training");
});
