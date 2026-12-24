import assert from "node:assert/strict";
import { test } from "node:test";
import { extractHighlightFrames } from "@/hooks/battle/highlight/extractHighlightFrames";
import { SceneShotStore } from "@/hooks/battle/highlight/sceneShotStore";
import type { ReplayData, ReplayFrame } from "@/utils/types/replay";

function record(total: number, damageAt: Record<number, number>) {
  const store = new SceneShotStore<number>();
  const frames = Array.from({ length: total }, (_, i) => {
    const v = damageAt[i];
    const dmg = v ? [{ v, x: 0, y: 0, c: false, ty: "player" }] : [];
    return { t: i * 100, dmg } as unknown as ReplayFrame;
  });
  frames.forEach((frame, i) => store.add(frame, i));
  return { store, frames };
}

const cases: [string, number, Record<number, number>][] = [
  ["maior golpe no meio", 1000, { 100: 5, 400: 90, 900: 30 }],
  ["maior golpe no fim", 600, { 100: 50, 598: 90 }],
  ["maior golpe no começo", 600, { 3: 90, 500: 10 }],
  ["empate fica com o primeiro", 600, { 200: 90, 400: 90 }],
  ["sem dano", 600, {}],
  ["luta curta", 12, { 5: 9 }],
];

for (const [name, total, damageAt] of cases) {
  test(`todo quadro do destaque tem a cena: ${name}`, () => {
    const { store, frames } = record(total, damageAt);
    const highlight = extractHighlightFrames({ frames } as ReplayData);
    assert.ok(highlight && highlight.frames.length > 0);
    for (const frame of highlight.frames) {
      assert.equal(store.get(frame), frames.indexOf(frame));
    }
    assert.ok(store.size <= 150);
  });
}

test("batalha recomeçada descarta as cenas da anterior", () => {
  const { store, frames } = record(100, { 50: 90 });
  store.add({ t: 0, dmg: [] } as unknown as ReplayFrame, 7);
  assert.equal(store.size, 1);
  assert.equal(store.get(frames[50]!), undefined);
});
