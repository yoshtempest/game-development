import { NPC_MELEE_COOLDOWN } from "@/data/cooldowns";
import { isAtLeastClass, isBossOrAbove } from "./npcRank";

/**
 * Pressão do NPC: o que impede que ficar parado apertando o ataque ganhe
 * qualquer luta. São três respostas, e todas têm uma saída para o jogador:
 *
 * - **contra-ataque** (raro para cima): depois de uma sequência de básicos ele
 *   ergue a guarda e devolve. Um golpe forte a quebra; o parry devolve de volta.
 * - **golpe pesado** (chefe para cima): anunciado, dá tempo de sair, bloquear
 *   ou aparar. Quem erra a hora perde um quarto da vida.
 * - **fúria** (chefe para cima, com pouca vida): os relógios dele correm mais.
 *
 * O tempo conta em ms de jogo somados por tick, nunca em `Date.now()`: assim
 * pausa e parada de tempo congelam o aviso junto com o resto da luta.
 */

const COMBO_HITS = 5;
/** Sem básico por esse tempo, a sequência zera. */
const COMBO_GAP_MS = 900;
export const COUNTER_GUARD_MS = 400;
const COUNTER_COOLDOWN_MS = 3000;
/** Quanto a guarda segura, em fração da vida do NPC: um básico não a quebra. */
const COUNTER_GUARD_HP_RATIO = 0.12;
export const COUNTER_MULTIPLIER = 1.5;

const HEAVY_FIRST_MS = 6000;
const HEAVY_COOLDOWN_MS = 9000;
export const HEAVY_WINDUP_MS = 600;
const HEAVY_RECOVER_MS = 500;
export const HEAVY_HP_RATIO = 0.25;

/** Distância em que ele decide golpear e em que o golpe alcança. */
const START_REACH = 100;
const STRIKE_REACH = 120;
const REACH_Y = 100;

const FURY_HP_RATIO = 0.3;
const FURY_SPEED = 1.25;

/**
 * Quem já tem defesa ou roteiro próprio. Somar outro por cima ou não faria
 * nada (Obra-prima apara tudo) ou quebraria a coreografia (Rei Piu no trono).
 */
const SCRIPTED_NPCS: ReadonlySet<string> = new Set([
  "dummy",
  "piupiu",
  "evilMorty",
  "theMasterPiece",
  "theStrongestManUnderTheHeavens",
]);

export type NpcMove = "guard" | "windup" | "recover";

export type NpcPressure = {
  move: NpcMove | null;
  leftMs: number;
  comboHits: number;
  comboGapMs: number;
  counterWaitMs: number;
  heavyWaitMs: number;
  guardLeft: number;
};

export function createNpcPressure(): NpcPressure {
  return {
    move: null,
    leftMs: 0,
    comboHits: 0,
    comboGapMs: 0,
    counterWaitMs: 0,
    heavyWaitMs: HEAVY_FIRST_MS,
    guardLeft: 0,
  };
}

export function isNpcFurious(
  npcType: string,
  npcClass: NPCClass,
  hp: number,
  maxHp: number,
): boolean {
  return (
    isBossOrAbove(npcClass) &&
    !SCRIPTED_NPCS.has(npcType) &&
    hp > 0 &&
    hp < maxHp * FURY_HP_RATIO
  );
}

/** Quanto os relógios do NPC correm: 1 no normal, mais na fúria. */
export function getFurySpeed(furious: boolean): number {
  return furious ? FURY_SPEED : 1;
}

/**
 * Intervalo mínimo entre dois golpes que entram. Fica um pouco abaixo do ritmo
 * de ataque dele: igual, os dois relógios empatam e um golpe já anunciado pelo
 * brilho seria descartado.
 */
export function getNpcHitCooldown(furious: boolean): number {
  return NPC_MELEE_COOLDOWN / getFurySpeed(furious) - 40;
}

/** Interrompe o que ele preparava (parry, atordoamento, medo). */
export function cancelNpcMove(pressure: NpcPressure): void {
  pressure.move = null;
  pressure.leftMs = 0;
  pressure.comboHits = 0;
}

export type NpcGuardOutcome = { blocked: boolean; remainingDamage: number };

/** Um golpe do jogador chegou: a guarda segura, quebra ou a sequência conta. */
export function takePlayerHit(params: {
  pressure: NpcPressure;
  npcType: string;
  npcClass: NPCClass;
  npcMaxHp: number;
  isBasic: boolean;
  getDamage: () => number;
}): NpcGuardOutcome {
  const { pressure, npcType, npcClass, npcMaxHp, isBasic, getDamage } = params;

  if (pressure.move === "guard") {
    const damage = getDamage();
    if (damage <= pressure.guardLeft) {
      pressure.guardLeft -= damage;
      return { blocked: true, remainingDamage: 0 };
    }
    const remainingDamage = damage - pressure.guardLeft;
    cancelNpcMove(pressure);
    return { blocked: true, remainingDamage };
  }

  const canCounter =
    isBasic &&
    pressure.move === null &&
    pressure.counterWaitMs <= 0 &&
    isAtLeastClass(npcClass, "rare") &&
    !SCRIPTED_NPCS.has(npcType);
  if (canCounter) {
    pressure.comboHits += 1;
    pressure.comboGapMs = COMBO_GAP_MS;
    if (pressure.comboHits >= COMBO_HITS) {
      // O golpe que fecha a sequência ainda entra; a guarda pega o próximo.
      pressure.comboHits = 0;
      pressure.counterWaitMs = COUNTER_COOLDOWN_MS;
      pressure.move = "guard";
      pressure.leftMs = COUNTER_GUARD_MS;
      pressure.guardLeft = npcMaxHp * COUNTER_GUARD_HP_RATIO;
    }
  }
  return { blocked: false, remainingDamage: 0 };
}

export type NpcPressureStep = {
  /** O NPC está ocupado neste tick: a IA dele não roda. */
  holding: NpcMove | null;
  /** Golpe que sai agora, se o alvo ainda estiver ao alcance. */
  strike: "counter" | "heavy" | null;
  /** O aviso do golpe pesado começou neste tick. */
  startedWindup: boolean;
};

export function stepNpcPressure(params: {
  pressure: NpcPressure;
  npcType: string;
  npcClass: NPCClass;
  dtMs: number;
  /** No chão, visível e sem outro ataque em curso. */
  isFree: boolean;
  distanceX: number;
  distanceY: number;
}): NpcPressureStep {
  const { pressure, npcType, npcClass, dtMs, isFree, distanceX, distanceY } =
    params;
  const step: NpcPressureStep = {
    holding: null,
    strike: null,
    startedWindup: false,
  };

  pressure.counterWaitMs = Math.max(0, pressure.counterWaitMs - dtMs);
  pressure.heavyWaitMs = Math.max(0, pressure.heavyWaitMs - dtMs);
  pressure.comboGapMs = Math.max(0, pressure.comboGapMs - dtMs);
  if (pressure.comboGapMs === 0) pressure.comboHits = 0;

  const within = (reach: number) => distanceX <= reach && distanceY <= REACH_Y;

  if (pressure.move !== null) {
    step.holding = pressure.move;
    pressure.leftMs -= dtMs;
    if (pressure.leftMs > 0) return step;

    if (pressure.move === "recover") {
      cancelNpcMove(pressure);
      return step;
    }
    if (within(STRIKE_REACH)) {
      step.strike = pressure.move === "guard" ? "counter" : "heavy";
    }
    if (pressure.move === "windup") {
      pressure.move = "recover";
      pressure.leftMs = HEAVY_RECOVER_MS;
    } else {
      cancelNpcMove(pressure);
    }
    return step;
  }

  if (
    isFree &&
    pressure.heavyWaitMs <= 0 &&
    within(START_REACH) &&
    isBossOrAbove(npcClass) &&
    !SCRIPTED_NPCS.has(npcType)
  ) {
    pressure.heavyWaitMs = HEAVY_COOLDOWN_MS;
    pressure.move = "windup";
    pressure.leftMs = HEAVY_WINDUP_MS;
    step.holding = "windup";
    step.startedWindup = true;
  }
  return step;
}
