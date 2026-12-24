import assert from "node:assert/strict";
import { test } from "node:test";
import { updateArmedPapers } from "@/services/npc/attacks/maugrelo/papers";
import { initMaugreloAi } from "@/services/npc/attacks/maugrelo/state";

test("papéis que explodem juntos ferem uma vez só", () => {
  const ai = initMaugreloAi(1);
  const armedAt = 10_000;
  ai.landedPapers = [1, 2, 3].map((id) => ({
    id,
    x: 100,
    y: 535,
    sprite: "paper" as const,
    createdAt: 0,
    armedAt: armedAt + id * 100,
  }));

  let hits = 0;
  for (let now = armedAt; now < armedAt + 5000; now += 20) {
    updateArmedPapers(ai, 100, 535, () => hits++, now);
  }
  assert.equal(hits, 1);
  assert.ok(ai.landedPapers.every((paper) => paper.sprite === "explosion"));
});
