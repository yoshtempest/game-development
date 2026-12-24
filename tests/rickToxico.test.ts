import assert from "node:assert/strict";
import { test } from "node:test";
import { RICK_CRITTER_COUNT } from "@/data/npc/rickToxico";
import { getNpcArena } from "@/gameRules/npc/arena";
import {
  initRickSkills,
  startRickSkill,
  tickCritters,
  tickRickSkill,
  type RickSkillState,
} from "@/services/npc/attacks/rickToxico/skills";
import type { NPCBattleState } from "@/utils/types/npc/npc";
import type { BehaviorContext } from "@/utils/types/npc/npcBehavior";

const TICK_MS = 20;

/** Roda `ms` de luta com o jogador parado, só com as habilidades. */
function run(
  only: "critters" | "morty" | "domain",
  ms: number,
  overrides: Partial<BehaviorContext> = {},
) {
  const log = { bites: 0, laser: 0, fixed: 0, poison: 0, maxObjects: 0 };
  const npc: NPCBattleState = { x: 800, y: 550, state: "idle", direction: "left" };
  const skill: RickSkillState = initRickSkills(0);
  skill.lastCritters = only === "critters" ? -1e6 : 1e6;
  skill.lastMorty = only === "morty" ? -1e6 : 1e6;
  skill.lastDomain = only === "domain" ? -1e6 : 1e6;
  for (let now = 0; now <= ms; now += TICK_MS) {
    const ctx = {
      npc,
      now,
      targetX: 300,
      playerState: "idle",
      onMeleeHit: () => (log.bites += 1),
      onLaserHit: () => (log.laser += 1),
      onFixedHit: (amount: number) => (log.fixed += amount),
      onApplyDebuff: () => (log.poison += 1),
      ...overrides,
    } as unknown as BehaviorContext;
    tickCritters(ctx, skill);
    if (skill.action === "none") startRickSkill(ctx, skill);
    if (skill.action !== "none") tickRickSkill(ctx, skill);
    log.maxObjects = Math.max(log.maxObjects, getNpcArena(npc).objects.length);
  }
  return { log, arena: getNpcArena(npc) };
}

test("cinco bichos cruzam o mapa, mordem uma vez cada e somem", () => {
  const { log, arena } = run("critters", 6_000);
  assert.equal(log.maxObjects, RICK_CRITTER_COUNT);
  assert.equal(log.bites, RICK_CRITTER_COUNT);
  assert.equal(arena.objects.length, 0);
});

test("quem está no ar passa por cima dos bichos", () => {
  const { log } = run("critters", 6_000, { playerState: "jump" });
  assert.equal(log.bites, 0);
});

test("laser do Morty dura 2 s e não alcança quem está atrás dele", () => {
  const front = run("morty", 6_000);
  assert.equal(front.log.laser, 50);
  assert.equal(front.arena.beam, null);
  assert.equal(front.arena.objects.length, 0);

  // Mira para a esquerda; o jogador passa para trás durante o aviso.
  let t = 0;
  const behind = run("morty", 6_000, {
    get targetX() {
      return (t += 1) > 20 ? 900 : 300;
    },
  });
  assert.equal(behind.log.laser, 0);
});

test("domínio: 1 golpe a cada 10 ms de explosão e veneno garantido", () => {
  const { log, arena } = run("domain", 6_000);
  assert.equal(log.poison, 1);
  assert.equal(log.fixed, 60);
  assert.equal(arena.objects.length, 0);
});
