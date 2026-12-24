import assert from "node:assert/strict";
import { test } from "node:test";

import { getPetFoodXP, listPetFoods } from "@/gameRules/pets/feeding";

test("peixe, colheita e comida alimentam; o resto não", () => {
  assert.ok(getPetFoodXP("breaded_fish") > 0);
  assert.ok(getPetFoodXP("queijo_cabra") > 0);
  assert.equal(getPetFoodXP("bait_worm"), 0);
  assert.ok(
    getPetFoodXP("reincarnated_breaded_fish") > getPetFoodXP("breaded_fish"),
  );
});

test("a lista junta pilhas repetidas e ignora o que não é comida", () => {
  const foods = listPetFoods([
    { id: "queijo_cabra", qty: 1 },
    { id: "breaded_fish", qty: 2 },
    { id: "breaded_fish", qty: 3 },
    { id: "bait_worm", qty: 9 },
  ]);
  assert.deepEqual(
    foods.map(({ id, qty }) => [id, qty]),
    [
      ["breaded_fish", 5],
      ["queijo_cabra", 1],
    ],
  );
});
