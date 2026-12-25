import assert from "node:assert/strict";
import { test } from "node:test";
import { CHARACTERS } from "@/data/options/characters";
import { QUESTS } from "@/data/quests";
import { BABIDI_CELL, CROWS_QUEST, CROW_FEATHERS } from "@/data/scene/citadel";
import { getNewPlace } from "@/data/scene/newPlaces";
import { getSelectableCharacters } from "@/gameRules/menu/selectableCharacters";
import { getRickTalk } from "@/gameRules/quests/citadel";
import { NEW_PLACE_EXIT, getNewPlaceDoors } from "@/scenes/newPlace";

const open = { completed: false };
const done = { completed: true };

test("o Rick pede o resgate primeiro e a cápsula só ao Babidi", () => {
  const talk = (rescue: typeof open | undefined, capsule: typeof open | undefined, isBabidi: boolean) =>
    getRickTalk({ rescue, capsule, isBabidi });
  assert.equal(talk(undefined, undefined, false), "askRescue");
  assert.equal(talk(undefined, done, true), "askRescue");
  assert.equal(talk(open, undefined, false), "rescueWaiting");
  assert.equal(talk(done, undefined, false), "needsBabidi");
  assert.equal(talk(done, undefined, true), "askCapsule");
  // Quem já joga com um Babidi não espera o resgate para desentupir.
  assert.equal(talk(open, undefined, true), "askCapsule");
  assert.equal(talk(open, open, true), "capsuleWaiting");
  assert.equal(talk(open, done, true), "rescueWaiting");
  assert.equal(talk(done, done, false), "capsuleThanks");
});

test("há uma pena por passo da missão, em lugar que existe e fora das portas", () => {
  assert.equal(CROW_FEATHERS.length, QUESTS[CROWS_QUEST].counter);
  for (const { path, x, y } of CROW_FEATHERS) {
    assert.ok(getNewPlace(path), path);
    const taken = [NEW_PLACE_EXIT, BABIDI_CELL, ...getNewPlaceDoors(path)];
    assert.ok(!taken.some((spot) => spot.x === x && spot.y === y), path);
  }
});

test("o Babidi abre com a flag ou para quem já jogava com ele", () => {
  const has = (flags: FlagId[], babidi: { level: number; xp: number }) =>
    getSelectableCharacters({
      hasFlag: (flag) => flags.includes(flag),
      progress: { babidi },
    }).some(({ image }) => image === "babidi");
  assert.equal(has([], { level: 1, xp: 0 }), false);
  assert.equal(has(["babidiUnlocked"], { level: 1, xp: 0 }), true);
  assert.equal(has([], { level: 1, xp: 5 }), true);
  assert.equal(has([], { level: 9, xp: 0 }), true);
  assert.equal(CHARACTERS.filter((c) => !c.selectable).length, 1);
});
