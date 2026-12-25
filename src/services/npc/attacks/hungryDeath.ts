import { tryStrike } from "@/gameRules/npc/meleeWindup";
import { NpcAttack } from "@/services/npc/npcAttack";
import { chasePlayer } from "@/gameRules/npc/movement";
import {
  EIGHT_HUNDRED_MS,
  ONE_THOUSAND_MS,
  TWO_THOUSAND_MS,
  FOUR_THOUSAND_MS,
} from "@/data/ms";
import type {
  BehaviorContext,
  BehaviorResult,
} from "@/utils/types/npc/npcBehavior";

const MELEE_RANGE = 50;
const RUN_THRESHOLD = 150;
const RUN_SPEED_MULTIPLIER = 1.3;
const GRAB_DURATION = FOUR_THOUSAND_MS;
const GRAB_GET_DURATION = ONE_THOUSAND_MS;
const MELEE_COOLDOWN = EIGHT_HUNDRED_MS;
const GRAB_COOLDOWN = TWO_THOUSAND_MS;
/** Agarrão que errou: tempo até tentar o próximo. */
const GRAB_RETRY_MS = 1200;

// ── Edson, o alfa (#675) ──
/** Tempo entre o fim de uma fúria e o próximo farejar. */
const SMELL_COOLDOWN_MS = 9000;
const SMELL_MS = 900;
const YELL_MS = TWO_THOUSAND_MS;
const YELL_SCALE = 1.5;
const FRENZY_MS = 8000;
const FRENZY_DAMAGE = 2;

type HungryDeathState = NonNullable<
  NonNullable<BehaviorContext["npc"]["ai"]>["hungryDeath"]
>;

/**
 * Fareja, grita crescendo 50% e fica 8 s com os status em dobro. A defesa em
 * dobro sai do `trait` (`npcGuard`); o dano, do multiplicador do golpe. Devolve
 * `null` quando ele está livre para lutar normalmente.
 */
function runEdsonYell(
  npc: BehaviorContext["npc"],
  state: HungryDeathState,
  now: number,
  playSound: BehaviorContext["playSound"],
): BehaviorResult | null {
  if (state.yellAt !== undefined) {
    if (now - state.yellAt < YELL_MS) {
      return {
        x: npc.x,
        y: npc.y,
        state: "yelling",
        scale: YELL_SCALE,
        trait: "frenzy",
      };
    }
    state.yellAt = undefined;
    return null;
  }

  // A primeira conta começa quando ele entra em campo.
  state.smellAt ??= now + SMELL_COOLDOWN_MS;
  if (now < state.smellAt) return null;
  if (now - state.smellAt < SMELL_MS) {
    return { x: npc.x, y: npc.y, state: "smell" };
  }
  state.yellAt = now;
  state.frenzyUntil = now + FRENZY_MS;
  state.smellAt = state.frenzyUntil + SMELL_COOLDOWN_MS;
  playSound?.("hungryDeath");
  return { x: npc.x, y: npc.y, state: "yelling", trait: "frenzy" };
}

function chase(
  npc: BehaviorContext["npc"],
  targetX: number,
  targetY: number,
): { x: number; state: "run" | "walk" } {
  const distanceX = Math.abs(npc.x - targetX);
  const running = distanceX > RUN_THRESHOLD;
  const { x } = chasePlayer(
    npc,
    targetX,
    targetY,
    running ? RUN_SPEED_MULTIPLIER : 1,
    MELEE_RANGE,
  );
  return { x, state: running ? "run" : "walk" };
}

export class HungryDeathAttack extends NpcAttack {
  constructor() {
    super("hungryDeath");
  }

  execute(ctx: BehaviorContext): BehaviorResult {
    const result = this.fight(ctx);
    const frenzyUntil = ctx.npc.ai?.hungryDeath?.frenzyUntil ?? 0;
    return frenzyUntil > Date.now() ? { ...result, trait: "frenzy" } : result;
  }

  private fight(ctx: BehaviorContext): BehaviorResult {
    const { npc, targetX, targetY, onMeleeHit, onGrabPlayer, playSound } = ctx;
    const now = Date.now();

    if (!npc.ai) npc.ai = {};
    if (!npc.ai.hungryDeath) {
      npc.ai.hungryDeath = {
        grabPhase: null,
        grabStartTime: 0,
        attackCount: 0,
        lastMeleeAttack: 0,
        lastGrabEndTime: 0,
      };
    }

    const state = npc.ai.hungryDeath;

    if (state.grabPhase === "grabbing") {
      const elapsed = now - state.grabStartTime;

      if (elapsed >= GRAB_DURATION) {
        state.grabPhase = null;
        state.attackCount = 0;
        state.lastGrabEndTime = now;
        return { x: npc.x, y: npc.y, state: "walk" as const };
      }

      if (elapsed < GRAB_GET_DURATION) {
        playSound?.("hungryDeath");
        return { x: npc.x, y: npc.y, state: "get" as const };
      }

      if (now - state.lastMeleeAttack > MELEE_COOLDOWN) {
        onMeleeHit((state.frenzyUntil ?? 0) > now ? FRENZY_DAMAGE : 1);
        playSound?.("bite");
        state.attackCount++;
        state.lastMeleeAttack = now;
        return { x: npc.x, y: npc.y, state: "meleeAttack" as const };
      }

      return { x: npc.x, y: npc.y, state: "meleeAttack" as const };
    }

    if (ctx.isAlfa) {
      const yell = runEdsonYell(npc, state, now, playSound);
      if (yell) return yell;
    }

    if (now - state.lastGrabEndTime < GRAB_COOLDOWN) {
      const { x, state: runState } = chase(npc, targetX, targetY);
      return { x, y: npc.y, state: runState };
    }

    const { x, state: runState } = chase(npc, targetX, targetY);
    const grabbed = tryStrike({
      windup: ctx.meleeWindup,
      npcX: npc.x,
      npcY: npc.y,
      playerX: targetX,
      playerY: targetY,
      range: MELEE_RANGE,
      cooldown: GRAB_RETRY_MS,
      lastAttackRef: ctx.lastAttackRef,
      isUnparryable: true,
    });

    if (grabbed) {
      state.grabPhase = "grabbing";
      state.grabStartTime = now;
      state.lastMeleeAttack = now;

      onGrabPlayer?.(false);
      return { x: npc.x, y: npc.y, state: "get" as const };
    }

    return { x, y: npc.y, state: runState };
  }
}
