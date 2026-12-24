import {
  RICK_CRITTERS_COOLDOWN_MS,
  RICK_CRITTER_COUNT,
  RICK_CRITTER_DAMAGE,
  RICK_CRITTER_GAP,
  RICK_CRITTER_RADIUS,
  RICK_CRITTER_SPEED,
  RICK_DOMAIN_BLAST_MS,
  RICK_DOMAIN_COOLDOWN_MS,
  RICK_DOMAIN_FIRST_DELAY_MS,
  RICK_DOMAIN_HIT_MS,
  RICK_DOMAIN_NET_MS,
  RICK_DOMAIN_TOWER_MS,
  RICK_MORTY_AIM_MS,
  RICK_MORTY_COOLDOWN_MS,
  RICK_MORTY_LASER_MS,
  RICK_MORTY_LASER_TICK_MS,
  RICK_MORTY_OFFSET,
  RICK_POINT_MS,
} from "@/data/npc/rickToxico";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import { clampX } from "@/gameRules/movement/clampX";
import { BATTLE_LIMITS } from "@/gameRules/movement/constants";
import {
  addArenaObject,
  getNpcArena,
  removeArenaObjects,
} from "@/gameRules/npc/arena";
import type { NpcArena } from "@/utils/types/npc/arena";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

const GROUND_Y = BATTLE_SPAWN.npc.y;
const TOWER_HEIGHT = 330;
const ARENA_CENTER = (BATTLE_LIMITS.minX + BATTLE_LIMITS.maxX) / 2;

export type RickSkillState = {
  action: "none" | "critters" | "morty" | "domain";
  start: number;
  /** Lado travado ao apontar: o golpe não gira com o jogador. */
  direction: "left" | "right";
  fired: boolean;
  lastTick: number;
  lastCritters: number;
  lastMorty: number;
  lastDomain: number;
  /** Bichos que já morderam: cada um acerta uma vez só. */
  spentCritters: number[];
};

export function initRickSkills(now: number): RickSkillState {
  return {
    action: "none",
    start: 0,
    direction: "left",
    fired: false,
    lastTick: 0,
    lastCritters: now - RICK_CRITTERS_COOLDOWN_MS / 2,
    lastMorty: now,
    lastDomain: now - RICK_DOMAIN_COOLDOWN_MS + RICK_DOMAIN_FIRST_DELAY_MS,
    spentCritters: [],
  };
}

/** Fila de bichos fora da tela, do lado oposto ao que eles vão correr. */
function releaseCritters(arena: NpcArena, direction: "left" | "right"): void {
  const forward = direction === "right" ? 1 : -1;
  const edge = direction === "right" ? 0 : BATTLE_LIMITS.maxX + 80;
  for (let i = 0; i < RICK_CRITTER_COUNT; i++) {
    addArenaObject(arena, {
      kind: "toxicCritter",
      x: edge - forward * RICK_CRITTER_GAP * i,
      y: GROUND_Y,
      width: 60,
      height: 60,
      direction,
    });
  }
}

/** Bichos andando: seguem mesmo depois de o Rick voltar a jogar frasco. */
export function tickCritters(ctx: BehaviorContext, skill: RickSkillState): void {
  const arena = getNpcArena(ctx.npc);
  if (!arena.objects.some(({ kind }) => kind === "toxicCritter")) return;

  arena.objects = arena.objects.flatMap((object) => {
    if (object.kind !== "toxicCritter") return [object];
    const forward = object.direction === "right" ? 1 : -1;
    const x = object.x + forward * RICK_CRITTER_SPEED;
    const isGone = forward > 0 ? x > BATTLE_LIMITS.maxX + 100 : x < -40;
    return isGone ? [] : [{ ...object, x }];
  });

  if (ALL_PREDICATES.isAirborne(ctx.playerState)) return;
  const biter = arena.objects.find(
    ({ id, kind, x }) =>
      kind === "toxicCritter" &&
      Math.abs(x - ctx.targetX) <= RICK_CRITTER_RADIUS &&
      !skill.spentCritters.includes(id),
  );
  if (!biter) return;
  skill.spentCritters.push(biter.id);
  ctx.onMeleeHit(RICK_CRITTER_DAMAGE);
}

function start(
  skill: RickSkillState,
  action: RickSkillState["action"],
  ctx: BehaviorContext,
): void {
  skill.action = action;
  skill.start = ctx.now;
  skill.lastTick = ctx.now;
  skill.fired = false;
  skill.direction = ctx.targetX >= ctx.npc.x ? "right" : "left";
}

/** Começa a habilidade que estiver pronta, se houver. */
export function startRickSkill(
  ctx: BehaviorContext,
  skill: RickSkillState,
): void {
  const { now } = ctx;
  if (now - skill.lastDomain >= RICK_DOMAIN_COOLDOWN_MS) {
    start(skill, "domain", ctx);
    addArenaObject(getNpcArena(ctx.npc), {
      kind: "toxicTower",
      x: ARENA_CENTER,
      y: GROUND_Y,
      width: 90,
      height: TOWER_HEIGHT,
    });
    ctx.playSound?.("chargeAttack");
  } else if (now - skill.lastMorty >= RICK_MORTY_COOLDOWN_MS) {
    start(skill, "morty", ctx);
  } else if (now - skill.lastCritters >= RICK_CRITTERS_COOLDOWN_MS) {
    start(skill, "critters", ctx);
  }
}

function tickMorty(
  ctx: BehaviorContext,
  skill: RickSkillState,
  elapsed: number,
): void {
  const arena = getNpcArena(ctx.npc);
  const forward = skill.direction === "right" ? 1 : -1;
  const mortyX = clampX(ctx.npc.x + forward * RICK_MORTY_OFFSET);

  if (elapsed >= RICK_POINT_MS && !skill.fired) {
    skill.fired = true;
    addArenaObject(arena, {
      kind: "toxicMorty",
      x: mortyX,
      y: GROUND_Y,
      width: 110,
      height: 110,
      direction: skill.direction,
    });
    ctx.playSound?.("chargeAttack");
  }

  const laserAt = RICK_POINT_MS + RICK_MORTY_AIM_MS;
  if (elapsed < laserAt) return;
  if (elapsed >= laserAt + RICK_MORTY_LASER_MS) {
    arena.beam = null;
    removeArenaObjects(arena, "toxicMorty");
    skill.lastMorty = ctx.now;
    skill.action = "none";
    return;
  }

  const toX = forward > 0 ? BATTLE_LIMITS.maxX + 80 : 0;
  // Largo demais para pular: a fuga é atravessar para trás do Morty no aviso.
  arena.beam = {
    tone: "toxic",
    fromX: mortyX,
    toX,
    y: GROUND_Y - 60,
    height: 110,
    phase: elapsed < laserAt + 300 ? "starting" : "active",
  };
  if (ctx.now - skill.lastTick < RICK_MORTY_LASER_TICK_MS) return;
  skill.lastTick = ctx.now;
  if (
    ctx.targetX >= Math.min(mortyX, toX) &&
    ctx.targetX <= Math.max(mortyX, toX)
  ) {
    ctx.onLaserHit?.(mortyX);
  }
}

function tickDomain(
  ctx: BehaviorContext,
  skill: RickSkillState,
  elapsed: number,
): void {
  const arena = getNpcArena(ctx.npc);
  const has = (kind: NpcArena["objects"][number]["kind"]) =>
    arena.objects.some((object) => object.kind === kind);
  const cover = {
    x: ARENA_CENTER,
    y: GROUND_Y - TOWER_HEIGHT,
    width: 0,
    height: 0,
  };

  if (elapsed >= RICK_DOMAIN_TOWER_MS && !has("toxicNet")) {
    addArenaObject(arena, { kind: "toxicNet", ...cover });
  }

  const blastAt = RICK_DOMAIN_TOWER_MS + RICK_DOMAIN_NET_MS;
  if (elapsed < blastAt) return;

  if (!skill.fired) {
    skill.fired = true;
    skill.lastTick = ctx.now;
    addArenaObject(arena, { kind: "toxicBlast", ...cover });
    ctx.playSound?.("explosion");
    ctx.onApplyDebuff?.("poison");
  }

  const hits = Math.floor((ctx.now - skill.lastTick) / RICK_DOMAIN_HIT_MS);
  skill.lastTick += hits * RICK_DOMAIN_HIT_MS;
  // Os golpes de 10 ms que cabem no tick vão somados: cada um vale 1.
  if (hits > 0) ctx.onFixedHit?.(hits);

  if (elapsed >= blastAt + RICK_DOMAIN_BLAST_MS) {
    removeArenaObjects(arena, "toxicTower", "toxicNet", "toxicBlast");
    skill.lastDomain = ctx.now;
    skill.action = "none";
  }
}

/** Passo da habilidade em curso. O Rick fica parado enquanto ela dura. */
export function tickRickSkill(
  ctx: BehaviorContext,
  skill: RickSkillState,
): BehaviorResult {
  const elapsed = ctx.now - skill.start;
  const { npc } = ctx;

  if (skill.action === "domain") {
    tickDomain(ctx, skill, elapsed);
    return { x: npc.x, y: npc.y, state: "invoking" };
  }
  if (skill.action === "morty") {
    tickMorty(ctx, skill, elapsed);
  } else if (elapsed >= RICK_POINT_MS) {
    skill.spentCritters = [];
    releaseCritters(getNpcArena(npc), skill.direction);
    skill.lastCritters = ctx.now;
    skill.action = "none";
  }
  return {
    x: npc.x,
    y: npc.y,
    state: "charging",
    direction: skill.direction,
  };
}
