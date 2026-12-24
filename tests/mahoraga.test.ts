import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DHARMA_SPHERES_REQUIRED,
  countDharmaPieces,
  getMahoragaDharmaDrop,
} from "@/gameRules/battle/loot/mahoragaDrop";

test("dez vitórias juntam o conjunto do Dharma, e nada cai depois", () => {
  const items: { id: ItemId; qty: number }[] = [];
  for (let win = 0; win <= DHARMA_SPHERES_REQUIRED; win++) {
    assert.equal(countDharmaPieces(items).isComplete, false);
    const drop = getMahoragaDharmaDrop(items);
    assert.equal(
      drop,
      win < DHARMA_SPHERES_REQUIRED ? "dharma_sphere" : "dharma_wheel",
    );
    assert.ok(drop);
    const owned = items.find(({ id }) => id === drop);
    if (owned) owned.qty++;
    else items.push({ id: drop, qty: 1 });
  }
  assert.equal(countDharmaPieces(items).isComplete, true);
  assert.equal(getMahoragaDharmaDrop(items), null);
});
