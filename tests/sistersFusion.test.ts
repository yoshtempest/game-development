import assert from "node:assert/strict";
import { test } from "node:test";
import { launchPlayer } from "@/gameRules/battle/launchPlayer";
import { getNpcArena } from "@/gameRules/npc/arena";
import { PlanetarySistersAttack } from "@/services/npc/attacks/planetarySisters";
import type { NPCBattleState } from "@/utils/types/npc/npc";
import type { BehaviorContext } from "@/utils/types/npc/npcBehavior";

const GROUND = 550;
const MAX_HP = 1000;

/** Luta contra um jogador que só sofre: a física é a do jogo, por tick. */
function fight(ms: number, playerX = 400) {
  const attack = new PlanetarySistersAttack();
  let npc: NPCBattleState = { x: 700, y: GROUND, state: "idle", direction: "left" };
  const player = { x: playerX, y: GROUND, velY: 0 };
  const log = {
    hp: MAX_HP,
    diedAt: 0,
    hits: [] as { t: number; multiplier: number }[],
    lasers: 0,
    pushes: 0,
    launches: [] as number[],
    messages: [] as string[],
    kinds: new Set<string>(),
    minY: GROUND,
    vulnerableTicks: 0,
  };
  for (let t = 0; t < ms && !log.diedAt; t += 20) {
    const ctx = {
      npc,
      now: 1_000_000 + t,
      playerX: player.x,
      playerY: player.y,
      targetX: player.x,
      targetY: player.y,
      playerState: "idle",
      playerDirection: "right",
      npcPhase: 2,
      npcHp: log.hp,
      npcMaxHp: MAX_HP,
      onMeleeHit: (multiplier = 1) => log.hits.push({ t, multiplier }),
      onPushPlayer: () => (log.pushes += 1),
      onLaserHit: () => (log.lasers += 1),
      onLaunchPlayer: (velY: number) => {
        log.launches.push(velY);
        player.velY = velY;
        if (velY < 0) player.y -= 1;
      },
      onSystemMessage: (text: string) => log.messages.push(text),
      onSetNpcHp: (hp: number) => {
        log.hp = hp;
        if (hp <= 0) log.diedAt = t;
      },
    } as unknown as BehaviorContext;
    const result = attack.execute(ctx);
    npc = { ...npc, x: result.x, y: result.y ?? npc.y };
    if (result.trait !== "untouchable") log.vulnerableTicks += 1;
    const arena = getNpcArena(npc);
    for (const { kind } of arena.objects) log.kinds.add(kind);
    if (player.y < GROUND || player.velY < 0) {
      player.velY += 1;
      player.y = Math.min(GROUND, player.y + player.velY);
      if (player.y === GROUND) player.velY = 0;
    }
    log.minY = Math.min(log.minY, player.y);
  }
  return { npc, log };
}

test("aguentar um minuto quebra a fusão, e nem um segundo antes", () => {
  const { log } = fight(70_000);
  assert.ok(log.diedAt >= 60_000 && log.diedAt <= 63_000);
  assert.equal(log.vulnerableTicks, 0);
});

test("a barra de vida é o relógio", () => {
  const { log } = fight(30_000);
  assert.ok(Math.abs(log.hp - MAX_HP / 2) <= 5);
});

test("a rotação usa todos os golpes da issue", () => {
  const { log, npc } = fight(40_000);
  assert.ok(log.pushes >= 2);
  assert.ok(log.launches.some((v) => v < 0) && log.launches.some((v) => v > 0));
  assert.ok(log.minY < GROUND - 100);
  assert.ok(log.messages.some((text) => text.includes("Yowai Mo")));
  assert.ok(log.lasers >= 8);
  assert.ok(log.kinds.has("genkiDama") && log.kinds.has("genkiBlast"));
  assert.equal(getNpcArena(npc).beam, null);
});

test("combo bate cinco vezes com cerca de 50 ms entre os golpes", () => {
  const { log } = fight(6_000);
  const combo = log.hits.filter(({ multiplier }) => multiplier === 0.3);
  assert.equal(combo.length, 5);
  for (let i = 1; i < combo.length; i++) {
    const gap = (combo[i]?.t ?? 0) - (combo[i - 1]?.t ?? 0);
    assert.ok(gap >= 50 && gap <= 60);
  }
});

test("lançar solta o jogador do agarrão", () => {
  const held = {
    mode: "battle",
    y: GROUND,
    velY: 0,
    grabbedUntil: 99,
    throwStartTime: 5,
  } as Player;
  const up = launchPlayer(held, -22);
  assert.equal(up.grabbedUntil, 0);
  assert.equal(up.throwStartTime, 0);
  assert.equal(up.velY, -22);
  assert.ok(up.y < GROUND);
});
