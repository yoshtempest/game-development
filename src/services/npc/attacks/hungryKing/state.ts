export type HungryKingAI = {
  knownPhase: number;
  hasSummoned: boolean;
  jumpState: "idle" | "jumping" | "inJump" | "jumpAttack";
  jumpStartTime: number;
  jumpTargetX: number;
  lastJump: number;
  landingTime: number;
  summonEndTime: number;
  /** Estado do ataque burst a distância (windup = sprite attack.webp). */
  burstState: "idle" | "windup";
  burstStartTime: number;
  lastBurst: number;
  lastSpriteState?: string;
};

import { JUMP_COOLDOWN } from "@/data/cooldowns";
import {
  FOUR_HUNDRED_MS,
  FOUR_THOUSAND_MS,
  FIVE_HUNDRED_MS,
  SIX_HUNDRED_MS,
  ONE_THOUSAND_FIVE_HUNDRED_MS,
  TWO_THOUSAND_MS,
} from "@/data/ms";

export { JUMP_COOLDOWN };
export const MELEE_RANGE = 40;
export const JUMP_DURATION = ONE_THOUSAND_FIVE_HUNDRED_MS;
export const JUMP_THRESHOLD = 200;
export const JUMP_HEIGHT = 220;
export const JUMP_RISE_MS = FOUR_HUNDRED_MS;
export const JUMP_FLIGHT_MS = SIX_HUNDRED_MS;
export const JUMP_RECOVERY_MS = FIVE_HUNDRED_MS;

/** Duração da invocação na entrada da fase 2 (câmera focada no rei). */
export const INVOCATION_MS = TWO_THOUSAND_MS;

/** Distância mínima (px) para o rei lançar a burst em vez de atacar de perto. */
export const BURST_MIN_RANGE = 100;
/** Windup do burst: o rei segura o sprite `attack.webp` antes de disparar. */
export const BURST_WINDUP_MS = SIX_HUNDRED_MS;
/** Intervalo entre dois bursts (inclui o perseguir o jogador no meio). */
export const BURST_COOLDOWN = FOUR_THOUSAND_MS;

export function initHungryKingAi(phase: number): HungryKingAI {
  const now = Date.now();
  return {
    knownPhase: phase,
    hasSummoned: false,
    jumpState: "idle",
    jumpStartTime: now,
    jumpTargetX: 0,
    lastJump: 0,
    landingTime: now,
    summonEndTime: 0,
    burstState: "idle",
    burstStartTime: 0,
    lastBurst: 0,
  };
}

export function handlePhaseChange(ai: HungryKingAI, newPhase: number) {
  ai.knownPhase = newPhase;
  ai.hasSummoned = false;
  ai.jumpState = "idle";
  ai.burstState = "idle";
  ai.lastBurst = 0;
}
