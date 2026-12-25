import assert from "node:assert/strict";
import { test } from "node:test";
import { getSpringLaunch } from "@/gameRules/battle/arenaSprings";
import { getNpcArena } from "@/gameRules/npc/arena";
import { createMeleeWindup } from "@/gameRules/npc/meleeWindup";
import { NeimitoAttack } from "@/services/npc/attacks/neimito";
import {
  getHeavyRockX,
  SPRING_XS,
  STONE_HITS,
  STONE_SPOTS,
} from "@/services/npc/attacks/neimito/arena";
import type { NPCBattleState } from "@/utils/types/npc/npc";
import type { BehaviorContext } from "@/utils/types/npc/npcBehavior";

type Script = (tick: number) => Partial<BehaviorContext>;

function fight(ticks: number, script: Script) {
  const attack = new NeimitoAttack();
  let npc: NPCBattleState = { x: 800, y: 550, state: "idle", direction: "left" };
  const log = { hits: 0, statuses: [] as string[], states: new Set<string>() };
  for (let tick = 0; tick < ticks; tick++) {
    const ctx = {
      npc,
      now: 1_000_000 + tick * 20,
      playerX: 300,
      playerY: 550,
      targetX: 300,
      targetY: 550,
      playerState: "idle",
      npcPhase: 1,
      projectile: null,
      setProjectile: () => {},
      setForceIdle: () => {},
      lastAttackRef: { current: Date.now() + 1e9 },
      meleeWindup: createMeleeWindup(),
      onMeleeHit: () => (log.hits += 1),
      onApplyDebuff: (status: string) => log.statuses.push(status),
      ...script(tick),
    } as unknown as BehaviorContext;
    const result = attack.execute(ctx);
    npc = { ...npc, x: result.x, y: result.y ?? npc.y, trait: result.trait };
    if (result.state) log.states.add(result.state);
  }
  return { npc, arena: getNpcArena(npc), log };
}

test("campo começa com as molas e as pedras onde dá para pisar", () => {
  const { arena } = fight(1, () => ({}));
  assert.equal(arena.solids?.length, STONE_SPOTS.length);
  assert.equal(arena.objects.length, STONE_SPOTS.length + SPRING_XS.length);
});

test("três golpes quebram a pedra ao alcance e ela cai", () => {
  const near = { playerX: STONE_SPOTS[0].x, playerY: 550 };
  const { arena } = fight(60, (tick) => ({
    ...near,
    playerState: tick % 4 === 1 && tick < STONE_HITS * 4 ? "attack" : "idle",
  }));
  assert.equal(arena.solids?.length, STONE_SPOTS.length - 1);
});

test("segurar o golpe conta uma vez só", () => {
  const { arena } = fight(60, () => ({
    playerX: STONE_SPOTS[0].x,
    playerState: "attack",
  }));
  assert.equal(arena.solids?.length, STONE_SPOTS.length);
});

test("bola cai como meteoro em quem ficou parado e deixa lento", () => {
  const { log } = fight(420, () => ({ npcPhase: 1 }));
  assert.ok(log.states.has("kick"));
  assert.ok(log.statuses.includes("paralyze"));
  assert.ok(log.hits >= 1);
});

test("fase 2: pedra vira parede, kaioken e o pisão refaz as pedras", () => {
  const { npc, arena, log } = fight(700, (tick) => ({
    npcPhase: 2,
    targetX: 330,
    playerX: 330,
    playerState: tick % 4 === 1 && tick < STONE_HITS * 4 ? "attack" : "idle",
  }));
  assert.equal(npc.trait, "frenzy");
  assert.ok(arena.solids?.some(({ type }) => type === "wall"));
  assert.ok(log.states.has("jumpAttack"));
  assert.equal(
    arena.solids?.filter(({ type }) => type === "platform").length,
    STONE_SPOTS.length,
  );
});

test("pedra pesada nunca cai em cima do jogador", () => {
  for (const [npcX, targetX] of [
    [800, 300],
    [320, 300],
    [900, 940],
  ] as const) {
    assert.ok(Math.abs(getHeavyRockX(npcX, targetX) - targetX) >= 90);
  }
});

test("mola só lança quem está no chão em cima dela", () => {
  const { arena } = fight(1, () => ({}));
  const player = {
    x: SPRING_XS[0],
    y: 550,
    velY: 0,
    state: "idle",
    mode: "battle",
  } as Player;
  assert.ok((getSpringLaunch(player, arena.objects) ?? 0) < 0);
  assert.equal(getSpringLaunch({ ...player, x: 300 }, arena.objects), null);
  assert.equal(getSpringLaunch({ ...player, y: 400 }, arena.objects), null);
});
