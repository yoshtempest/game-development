import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createNpcPressure,
  getFurySpeed,
  getNpcHitCooldown,
  isNpcFurious,
  stepNpcPressure,
  takePlayerHit,
  type NpcPressure,
} from "@/gameRules/battle/npc/npcPressure";

const hit = (pressure: NpcPressure, damage = 10, isBasic = true) =>
  takePlayerHit({
    pressure,
    npcType: "maugrelo",
    npcClass: "boss",
    npcMaxHp: 1000,
    isBasic,
    getDamage: () => damage,
  });

const step = (pressure: NpcPressure, dtMs: number, distanceX = 40) =>
  stepNpcPressure({
    pressure,
    npcType: "maugrelo",
    npcClass: "boss",
    dtMs,
    isFree: true,
    distanceX,
    distanceY: 0,
  });

test("cinco básicos seguidos erguem a guarda, que segura o próximo", () => {
  const pressure = createNpcPressure();
  for (let i = 0; i < 5; i++) assert.equal(hit(pressure).blocked, false);
  assert.equal(pressure.move, "guard");
  assert.deepEqual(hit(pressure), { blocked: true, remainingDamage: 0 });
});

test("golpe acima de 12% da vida quebra a guarda e cancela o contra-ataque", () => {
  const pressure = createNpcPressure();
  for (let i = 0; i < 5; i++) hit(pressure);
  assert.deepEqual(hit(pressure, 200, false), {
    blocked: true,
    remainingDamage: 80,
  });
  assert.equal(pressure.move, null);
});

test("pausa entre os golpes zera a sequência", () => {
  const pressure = createNpcPressure();
  for (let i = 0; i < 4; i++) hit(pressure);
  step(pressure, 1000);
  hit(pressure);
  assert.equal(pressure.move, null);
});

test("golpe pesado avisa antes e só acerta quem ficou perto", () => {
  for (const [distance, strike] of [
    [40, "heavy"],
    [300, null],
  ] as const) {
    const pressure = createNpcPressure();
    assert.equal(step(pressure, 6000).startedWindup, true);
    assert.equal(step(pressure, 300).strike, null);
    assert.equal(step(pressure, 300, distance).strike, strike);
    assert.equal(pressure.move, "recover");
  }
});

test("NPC comum e NPC com roteiro próprio não contra-atacam", () => {
  for (const [npcType, npcClass] of [
    ["rice", "common"],
    ["evilMorty", "boss"],
  ] as const) {
    const pressure = createNpcPressure();
    for (let i = 0; i < 10; i++) {
      takePlayerHit({
        pressure,
        npcType,
        npcClass,
        npcMaxHp: 100,
        isBasic: true,
        getDamage: () => 1,
      });
    }
    assert.equal(pressure.move, null);
  }
});

test("fúria: só chefe com menos de 30% da vida, e o golpe não é descartado", () => {
  assert.equal(isNpcFurious("maugrelo", "boss", 299, 1000), true);
  assert.equal(isNpcFurious("maugrelo", "boss", 300, 1000), false);
  assert.equal(isNpcFurious("rice", "common", 1, 1000), false);
  // O ritmo de ataque na fúria tem de ser maior que o intervalo entre acertos.
  assert.ok(getNpcHitCooldown(true) < getNpcHitCooldown(false) / getFurySpeed(true));
});
