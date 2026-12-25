import assert from "node:assert/strict";
import { test } from "node:test";
import { StrayCatConstants } from "@/data/characters/srGuaxinim/strayCat";
import {
  getStrayCatBelly,
  stepStrayCat,
  type StrayCatCast,
  type StrayCatEnemy,
} from "@/gameRules/battle/characters/srGuaxinim/strayCat";

const BELLY = getStrayCatBelly({
  x: 200,
  y: 550,
  state: "idle",
  battleDirection: "right",
});

function run(getEnemies: (ageMs: number) => StrayCatEnemy[]) {
  let cast: StrayCatCast | null = { ageMs: 0, bubbles: [] };
  const bursts: { x: number; y: number }[] = [];
  const targets = new Set<string | null>();
  while (cast) {
    const next = stepStrayCat(cast, BELLY, getEnemies(cast.ageMs));
    bursts.push(...next.bursts);
    cast = next.cast;
    cast?.bubbles.forEach((bubble) => targets.add(bubble.targetId));
  }
  return { bursts, targets };
}

test("três bolhas saem da barriga e estouram no inimigo", () => {
  const { bursts } = run(() => [{ id: "npc", x: 700, y: 550 }]);
  assert.equal(bursts.length, StrayCatConstants.BUBBLES);
  for (const { x, y } of bursts) {
    // O dano mede até o pé do inimigo: o raio tem de alcançar.
    const reach = Math.hypot(700 - x, 550 - y);
    assert.ok(reach <= StrayCatConstants.EXPLOSION_RADIUS_PX, `${reach}`);
  }
});

test("com três inimigos, cada bolha persegue um", () => {
  const { bursts, targets } = run(() => [
    { id: "npc", x: 900, y: 550 },
    { id: "a", x: 20, y: 550 },
    { id: "b", x: 200, y: 250 },
  ]);
  assert.deepEqual([...targets].sort(), ["a", "b", "npc"]);
  assert.equal(bursts.length, 3);
});

test("alvo que cai no caminho é trocado pelo mais próximo", () => {
  const { bursts } = run((ageMs) =>
    ageMs < 1000
      ? [{ id: "a", x: 900, y: 550 }]
      : [{ id: "b", x: 40, y: 550 }],
  );
  assert.equal(bursts.length, 3);
  assert.ok(bursts.every(({ x }) => Math.abs(x - 40) <= 40));
});

test("sem inimigo elas seguem em frente e estouram no fim da vida", () => {
  const { bursts } = run(() => []);
  assert.equal(bursts.length, 3);
  assert.ok(bursts.every(({ x }) => x > BELLY.x));
});

test("a barriga acompanha o lado e a pose do sprite", () => {
  const at = (state: PlayerState, battleDirection: "left" | "right") =>
    getStrayCatBelly({ x: 500, y: 550, state, battleDirection }).x - 500;
  assert.ok(at("idle", "right") > 0);
  assert.ok(at("idle", "left") < 0);
  assert.ok(at("run", "right") < 0);
});
