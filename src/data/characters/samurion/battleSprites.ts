import { DEFAULT_SAMUEL_WEAPON } from "@/data/characters/samurion/grimoire";
import type { SamuelWeapon } from "@/data/characters/samurion/grimoire";

type SamuelSpriteSet = {
  /** Usado em todo estado sem arte própria no conjunto. */
  fallback: string;
  states: Partial<Record<PlayerState, string>>;
};

/**
 * Sprites de batalha do Samuel por arma, relativos a `samurion/inFight/`.
 *
 * Cada arma foi desenhada com um conjunto diferente de poses (só a espada tem
 * corrida e pulo, só o martelo tem bloqueio), então o que falta é declarado
 * aqui e cai no `fallback` da própria arma: pegar a pose de outra arma faria
 * ela trocar de mão no meio do golpe.
 */
const SAMUEL_BATTLE_SPRITES: Record<SamuelWeapon, SamuelSpriteSet> = {
  dianeHammer: {
    fallback: "Diane/idle/idle1",
    states: {
      idle2: "Diane/idle/idle2",
      idle3: "Diane/idle/idle3",
      walk: "Diane/movement/walk",
      preWalk: "Diane/movement/walk",
      preRun: "Diane/movement/walk",
      run: "Diane/movement/walk",
      dash: "Diane/movement/walk",
      preAttack: "Diane/attacks/preAttack",
      preKick: "Diane/attacks/preAttack",
      attack: "Diane/attacks/attack",
      crit: "Diane/attacks/attack",
      punch: "Diane/attacks/attack",
      kick: "Diane/attacks/attack",
      lowKick: "Diane/attacks/attack",
      blockAttack: "Diane/attacks/attack",
      fallingAttack: "Diane/attacks/attack",
      blocked: "Diane/blocked",
    },
  },
  gutsSword: {
    fallback: "Guts/idle/idle",
    states: {
      idleCrounched: "Guts/idle/idleCrounched",
      walkCrounched: "Guts/movement/walkCrounched",
      walk: "Guts/movement/run",
      preWalk: "Guts/movement/run",
      preRun: "Guts/movement/run",
      run: "Guts/movement/run",
      dash: "Guts/habilities/dash/dash",
      preJump: "Guts/idle/idleCrounched",
      jump: "Guts/jump/jump",
      falling: "Guts/jump/jump",
      fallingAttack: "Guts/jump/fallingAttack",
      preAttack: "Guts/habilities/airSlash/preAirSlash",
      preKick: "Guts/habilities/airSlash/preAirSlash",
      attack: "Guts/attacks/attack",
      punch: "Guts/attacks/attack",
      kick: "Guts/attacks/attack",
      lowKick: "Guts/attacks/attack",
      blockAttack: "Guts/attacks/attack",
      crit: "Guts/habilities/airSlash/crit",
    },
  },
  escanorAxe: {
    fallback: "Escanor/idle/idleTransformingEscanor",
    states: {
      idleCrounched: "Escanor/idle/idleCrounched",
      walkCrounched: "Escanor/movement/walkCrounched",
      preJump: "Escanor/idle/idleCrounched",
      preAttack: "Escanor/attacks/preAttack",
      preKick: "Escanor/attacks/preAttack",
      attack: "Escanor/attacks/preAttack",
      crit: "Escanor/attacks/preAttack",
      punch: "Escanor/attacks/preAttack",
      kick: "Escanor/attacks/preAttack",
      lowKick: "Escanor/attacks/preAttack",
      blockAttack: "Escanor/attacks/preAttack",
      fallingAttack: "Escanor/attacks/preAttack",
    },
  },
};

function isSamuelWeapon(weapon: string | undefined): weapon is SamuelWeapon {
  return weapon != null && weapon in SAMUEL_BATTLE_SPRITES;
}

/** Arquivo (sem extensão) da pose do Samuel com a arma na mão. */
export function getSamuelBattleSprite(
  state: PlayerState,
  weapon?: string,
): string {
  const set =
    SAMUEL_BATTLE_SPRITES[
      isSamuelWeapon(weapon) ? weapon : DEFAULT_SAMUEL_WEAPON
    ];
  return set.states[state] ?? set.fallback;
}
