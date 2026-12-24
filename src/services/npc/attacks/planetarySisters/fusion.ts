import { FIFTY_MS, ONE_HUNDRED_MS } from "@/data/ms";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import { clampX } from "@/gameRules/movement/clampX";
import { BATTLE_LIMITS } from "@/gameRules/movement/constants";
import {
  addArenaObject,
  getNpcArena,
  removeArenaObjects,
} from "@/gameRules/npc/arena";
import type { NPCBattleState } from "@/utils/types/npc/npc";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

const GROUND_Y: number = BATTLE_SPAWN.npc.y;

/** Quanto o jogador precisa aguentar até a fusão se desfazer (issue #298). */
export const FUSION_MS = 60_000;
/** Entre a fusão acabar e ela quebrar. */
const BREAK_MS = 1_500;
/** Um salto maior que isto no relógio é pausa (menu), não tempo de luta. */
const MAX_STEP_MS = ONE_HUNDRED_MS;

/** Some, reaparece e só então prepara o golpe: é o aviso para defender. */
const TELEPORT_MS = 160;
const SIDE_DISTANCE = 55;
const HIT_RANGE = 90;
const REST_MS = 700;

const PUNCH_WINDUP_MS = 380;
const PUNCH_DAMAGE = 1.2;

const COMBO_HITS = 5;
const COMBO_INTERVAL_MS = FIFTY_MS;
/** Os cinco golpes juntos valem pouco mais que um soco. */
const COMBO_DAMAGE = 0.3;

const GRAB_WINDUP_MS = 300;
const GRAB_HOLD_MS = 500;
const LAUNCH_VEL_Y = -22;
const KICK_DELAY_MS = 450;
const KICK_VEL_Y = 26;
const KICK_DAMAGE = 1;
/** Ela chega ao chão antes dele, fala e acerta quem não se defender. */
const YOWAI_MO_MS = 600;
const YOWAI_MO = "Maria Maria: Yowai Mo";

const BEAM_CHARGE_MS = 1_200;
const BEAM_MS = 1_500;
const BEAM_TICK_MS = ONE_HUNDRED_MS;
const BEAM_HEIGHT = 70;
const BEAM_Y = GROUND_Y - 55;

const GENKI_CHARGE_MS = 2_500;
const GENKI_Y = 300;
const GENKI_DISTANCE = 230;
const GENKI_SIZE = 190;
const GENKI_SPEED = 14;
const GENKI_RADIUS = 150;
const GENKI_DAMAGE = 2.2;
const GENKI_BLAST_MS = 400;

type FusionMove = "punch" | "combo" | "juggle" | "beam" | "genki";

const ROTATION: readonly FusionMove[] = [
  "punch",
  "combo",
  "juggle",
  "punch",
  "combo",
  "beam",
  // A issue pede a Genki Dama logo depois do kamehameha.
  "genki",
];

/** Estado da fusão (fase 2). `step` avança dentro do golpe em curso. */
export type FusionAI = {
  leftMs: number;
  lastNow: number;
  move: FusionMove | "rest";
  moveStart: number;
  step: number;
  stepStart: number;
  lastTick: number;
  rotationIndex: number;
  brokenAt: number | null;
  genkiX: number;
};

export function initFusionAi(now: number): FusionAI {
  return {
    leftMs: FUSION_MS,
    lastNow: now,
    move: "rest",
    moveStart: now,
    step: 0,
    stepStart: now,
    lastTick: 0,
    rotationIndex: 0,
    brokenAt: null,
    genkiX: 0,
  };
}

type Pose = Pick<BehaviorResult, "x" | "y" | "state" | "hidden" | "direction">;

function nextStep(ai: FusionAI, now: number): void {
  ai.step += 1;
  ai.stepStart = now;
  ai.lastTick = 0;
}

function endMove(ai: FusionAI, now: number): void {
  ai.move = "rest";
  ai.moveStart = now;
  ai.step = 0;
  ai.stepStart = now;
  ai.lastTick = 0;
}

/** Costas do jogador; colado na borda, aparece pela frente. */
function getBehindX({ targetX, playerDirection }: BehaviorContext): number {
  const side = playerDirection === "right" ? -1 : 1;
  const x = targetX + side * SIDE_DISTANCE;
  return x === clampX(x) ? x : targetX - side * SIDE_DISTANCE;
}

function getFarX({ targetX }: BehaviorContext): number {
  const { minX, maxX } = BATTLE_LIMITS;
  return targetX < (minX + maxX) / 2 ? maxX - 20 : minX + 20;
}

/** Perto o bastante para a câmera, que segue o jogador, mostrar a esfera. */
function getGenkiX({ targetX }: BehaviorContext): number {
  const { minX, maxX } = BATTLE_LIMITS;
  const side = targetX < (minX + maxX) / 2 ? 1 : -1;
  return targetX + side * GENKI_DISTANCE;
}

function isInReach({ npc, targetX, targetY }: BehaviorContext): boolean {
  return (
    Math.abs(npc.x - targetX) <= HIT_RANGE &&
    Math.abs(npc.y - targetY) <= HIT_RANGE
  );
}

const stay = (npc: NPCBattleState, state: NPCBattleState["state"]): Pose => ({
  x: npc.x,
  y: npc.y,
  state,
});

/** Some onde está e reaparece em (x, y). Primeiro passo de todo golpe. */
function teleport(
  ctx: BehaviorContext,
  ai: FusionAI,
  x: number,
  y = GROUND_Y,
): Pose {
  if (ctx.now - ai.stepStart < TELEPORT_MS) {
    if (ai.lastTick === 0) {
      ai.lastTick = ctx.now;
      ctx.playSound?.("ematronTeleport");
    }
    return { ...stay(ctx.npc, "idle"), hidden: true };
  }
  nextStep(ai, ctx.now);
  return { x, y, state: "preAttack" };
}

/** Soco na barriga que joga o jogador longe. */
function tickPunch(ctx: BehaviorContext, ai: FusionAI): Pose {
  const { npc, now } = ctx;
  if (ai.step === 0) return teleport(ctx, ai, getBehindX(ctx));
  if (now - ai.stepStart < PUNCH_WINDUP_MS) return stay(npc, "prePunch");
  if (isInReach(ctx)) {
    ctx.onMeleeHit(PUNCH_DAMAGE);
    ctx.onPushPlayer?.(npc.x);
  }
  endMove(ai, now);
  return stay(npc, "punch");
}

function tickCombo(ctx: BehaviorContext, ai: FusionAI): Pose {
  const { npc, now } = ctx;
  if (ai.step === 0) return teleport(ctx, ai, getBehindX(ctx));
  if (ai.step === 1) {
    if (now - ai.stepStart >= PUNCH_WINDUP_MS) nextStep(ai, now);
    return stay(npc, "preAttack");
  }
  if (now - ai.lastTick < COMBO_INTERVAL_MS) return stay(npc, "meleeAttack");
  ai.lastTick = now;
  ai.step += 1;
  // O intervalo é o próprio golpe: a trava comum entre golpes comeria quatro.
  if (isInReach(ctx)) ctx.onMeleeHit(COMBO_DAMAGE, "physical", true);
  if (ai.step >= COMBO_HITS + 2) endMove(ai, now);
  return stay(npc, "meleeAttack");
}

/**
 * Agarra pelas costas e joga para cima, chuta de volta para o chão e já está
 * lá embaixo quando ele cai. Escapou do agarrão, o resto não acontece.
 */
function tickJuggle(ctx: BehaviorContext, ai: FusionAI): Pose {
  const { npc, now, targetX, targetY } = ctx;
  const elapsed = now - ai.stepStart;
  switch (ai.step) {
    case 0:
      return teleport(ctx, ai, getBehindX(ctx));
    case 1:
      if (elapsed < GRAB_WINDUP_MS) return stay(npc, "preAttack");
      if (!isInReach(ctx)) {
        endMove(ai, now);
        return stay(npc, "idle");
      }
      ctx.onGrabPlayer?.(npc.x > targetX);
      nextStep(ai, now);
      return stay(npc, "get");
    case 2:
      if (elapsed < GRAB_HOLD_MS) return stay(npc, "get");
      ctx.onLaunchPlayer?.(LAUNCH_VEL_Y);
      nextStep(ai, now);
      return stay(npc, "throw");
    case 3:
      if (elapsed < KICK_DELAY_MS) return stay(npc, "throw");
      nextStep(ai, now);
      return stay(npc, "throw");
    case 4: {
      const pose = teleport(ctx, ai, getBehindX(ctx), targetY);
      if (pose.hidden) return pose;
      ctx.onMeleeHit(KICK_DAMAGE, "physical", true);
      ctx.onLaunchPlayer?.(KICK_VEL_Y);
      return { ...pose, state: "kick" };
    }
    case 5:
      if (elapsed < ONE_HUNDRED_MS) return stay(npc, "kick");
      ctx.onSystemMessage?.(YOWAI_MO);
      nextStep(ai, now);
      return { x: npc.x, y: GROUND_Y, state: "idle" };
    default:
      if (elapsed < YOWAI_MO_MS) return stay(npc, "idle");
      if (isInReach(ctx)) {
        ctx.onMeleeHit(PUNCH_DAMAGE);
        ctx.onPushPlayer?.(npc.x);
      }
      endMove(ai, now);
      return stay(npc, "punch");
  }
}

/** Kamehameha: de longe, na altura do peito. Pular passa por cima. */
function tickBeam(ctx: BehaviorContext, ai: FusionAI): Pose {
  const { npc, now, targetX, targetY } = ctx;
  if (ai.step === 0) return teleport(ctx, ai, getFarX(ctx));
  const arena = getNpcArena(npc);
  // Não vira no meio do disparo: sai do lado do campo para o outro.
  const { minX, maxX } = BATTLE_LIMITS;
  const forward = npc.x > (minX + maxX) / 2 ? -1 : 1;
  const direction = forward > 0 ? "right" : "left";
  const elapsed = now - ai.stepStart;

  if (ai.step === 1) {
    if (elapsed >= BEAM_CHARGE_MS) {
      ctx.playSound?.("kamehameha");
      nextStep(ai, now);
    }
    return { ...stay(npc, "charging"), direction };
  }
  if (elapsed >= BEAM_MS) {
    arena.beam = null;
    endMove(ai, now);
    // Sem descanso: ela já começa a juntar a Genki Dama.
    ai.moveStart = now - REST_MS;
    return { ...stay(npc, "laser"), direction };
  }
  const fromX = npc.x + forward * 30;
  const toX = forward > 0 ? maxX + 80 : 0;
  arena.beam = {
    tone: "kamehameha",
    fromX,
    toX,
    y: BEAM_Y,
    height: BEAM_HEIGHT,
    phase: elapsed < 300 ? "starting" : "active",
  };
  if (now - ai.lastTick >= BEAM_TICK_MS) {
    ai.lastTick = now;
    const isAhead = (targetX - fromX) * forward >= 0;
    if (isAhead && targetY >= BEAM_Y) ctx.onLaserHit?.(npc.x);
  }
  return { ...stay(npc, "laser"), direction };
}

/** Genki Dama: cresce no alto e cai onde o jogador estava no lançamento. */
function tickGenki(ctx: BehaviorContext, ai: FusionAI): Pose {
  const { npc, now, targetX } = ctx;
  if (ai.step === 0) return teleport(ctx, ai, getGenkiX(ctx), GENKI_Y);
  const arena = getNpcArena(npc);
  const elapsed = now - ai.stepStart;
  const orb = arena.objects.find(({ kind }) => kind === "genkiDama");

  if (ai.step === 1) {
    if (!orb) {
      ctx.playSound?.("chargeAttack");
      addArenaObject(arena, {
        kind: "genkiDama",
        x: npc.x,
        y: npc.y - 90,
        width: 20,
        height: 20,
      });
      return stay(npc, "charging");
    }
    const size = 20 + (GENKI_SIZE - 20) * Math.min(1, elapsed / GENKI_CHARGE_MS);
    arena.objects = arena.objects.map((object) =>
      object === orb ? { ...object, width: size, height: size } : object,
    );
    if (elapsed >= GENKI_CHARGE_MS) {
      ai.genkiX = targetX;
      addArenaObject(arena, {
        kind: "meteorWarning",
        x: targetX,
        y: GROUND_Y + 10,
        width: GENKI_RADIUS * 2,
        height: 30,
      });
      nextStep(ai, now);
    }
    return stay(npc, "charging");
  }

  if (ai.step === 2 && orb) {
    const dx = ai.genkiX - orb.x;
    const dy = GROUND_Y + 40 - orb.y;
    const distance = Math.hypot(dx, dy);
    if (distance > GENKI_SPEED) {
      arena.objects = arena.objects.map((object) =>
        object === orb
          ? {
              ...object,
              x: orb.x + (dx / distance) * GENKI_SPEED,
              y: orb.y + (dy / distance) * GENKI_SPEED,
            }
          : object,
      );
      return stay(npc, "throw");
    }
    removeArenaObjects(arena, "genkiDama", "meteorWarning");
    addArenaObject(arena, {
      kind: "genkiBlast",
      x: ai.genkiX,
      y: GROUND_Y + 30,
      width: GENKI_RADIUS * 2.2,
      height: GENKI_RADIUS * 1.8,
    });
    ctx.playSound?.("explosion");
    if (Math.abs(targetX - ai.genkiX) <= GENKI_RADIUS) {
      ctx.onMeleeHit(GENKI_DAMAGE, "magical", true);
    }
    nextStep(ai, now);
    return stay(npc, "throw");
  }

  if (elapsed < GENKI_BLAST_MS) return stay(npc, "throw");
  removeArenaObjects(arena, "genkiBlast");
  endMove(ai, now);
  return { x: npc.x, y: GROUND_Y, state: "idle" };
}

const MOVES: Record<
  FusionMove,
  (ctx: BehaviorContext, ai: FusionAI) => Pose
> = {
  punch: tickPunch,
  combo: tickCombo,
  juggle: tickJuggle,
  beam: tickBeam,
  genki: tickGenki,
};

/** Fim do minuto: tudo que ela pôs no campo some e ela quebra. */
function tickBreak(ctx: BehaviorContext, ai: FusionAI): BehaviorResult {
  const { npc, now } = ctx;
  if (ai.brokenAt === null) {
    ai.brokenAt = now;
    const arena = getNpcArena(npc);
    arena.beam = null;
    arena.objects = [];
    ctx.onSystemMessage?.("A fusão acabou: Maria Maria está se quebrando.");
    ctx.playSound?.("boom");
  }
  if (now - ai.brokenAt >= BREAK_MS) ctx.onSetNpcHp?.(0);
  return {
    x: npc.x,
    y: GROUND_Y,
    state: "fall",
    hidden: false,
    trait: "untouchable",
  };
}

/**
 * Fusão "Maria Maria": luta de sobrevivência. Nada a fere, e a barra de vida é
 * o relógio: esvazia sozinha em um minuto, para o jogador ver quanto falta.
 */
export function tickFusion(ctx: BehaviorContext, ai: FusionAI): BehaviorResult {
  const { npc, now } = ctx;
  ai.leftMs -= Math.min(MAX_STEP_MS, Math.max(0, now - ai.lastNow));
  ai.lastNow = now;
  if (ai.leftMs <= 0) return tickBreak(ctx, ai);
  ctx.onSetNpcHp?.(
    Math.max(1, Math.ceil(((ctx.npcMaxHp ?? 1) * ai.leftMs) / FUSION_MS)),
  );

  if (ai.move === "rest") {
    if (now - ai.moveStart < REST_MS) {
      return {
        x: npc.x,
        y: GROUND_Y,
        state: "idle",
        hidden: false,
        trait: "untouchable",
      };
    }
    ai.move = ROTATION[ai.rotationIndex % ROTATION.length] ?? "punch";
    ai.rotationIndex += 1;
    ai.moveStart = now;
    ai.stepStart = now;
  }
  return { hidden: false, ...MOVES[ai.move](ctx, ai), trait: "untouchable" };
}
