import { DEFAULT_SAMUEL_WEAPON } from "@/data/characters/samurion/grimoire";
import type { SamuelWeapon } from "@/data/characters/samurion/grimoire";

/** Conjunto da Armadura de Berserker, que substitui o da espada (#385). */
export const BERSERKER_SPRITE_SET = "berserkerArmor";

type SamuelSpriteSetId = SamuelWeapon | typeof BERSERKER_SPRITE_SET;

type SamuelSpriteSet = {
  /** Usado em todo estado sem arte própria no conjunto. */
  fallback: string;
  states: Partial<Record<PlayerState, string>>;
};

/**
 * Poses das habilidades da espada do Guts. Valem também com a armadura fechada:
 * ela só tem a pose parada, e sem isto o golpe sairia sem animação.
 */
const GUTS_SKILL_SPRITES: Record<PlayerGutsState, string> = {
  gutsSlashOne: "Guts/habilities/airSlash/one",
  gutsSlashTwo: "Guts/habilities/airSlash/two",
  gutsPreDash: "Guts/habilities/dash/preDash",
  gutsVanish: "Guts/habilities/dash/dash",
  gutsDash: "Guts/habilities/dash/dash",
  gutsPreThrust: "Guts/habilities/thrust/preThrust",
  gutsThrust: "Guts/habilities/thrust/thrust",
  gutsOpeningDomain: "Guts/habilities/domainExpansion/openingDomain",
};

/**
 * Sprites de batalha do Samuel por arma, relativos a `samurion/inFight/`.
 *
 * Cada arma foi desenhada com um conjunto diferente de poses (só a espada tem
 * corrida e pulo, só o martelo tem bloqueio), então o que falta é declarado
 * aqui e cai no `fallback` da própria arma: pegar a pose de outra arma faria
 * ela trocar de mão no meio do golpe.
 */
const SAMUEL_BATTLE_SPRITES: Record<SamuelSpriteSetId, SamuelSpriteSet> = {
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
      dianePreSlam: "Diane/attacks/preAttack",
      dianeSlam: "Diane/attacks/attack",
      dianePreThrow: "Diane/get",
      dianeThrow: "Diane/attacks/attack",
    },
  },
  gutsSword: {
    fallback: "Guts/idle/idle",
    states: {
      ...GUTS_SKILL_SPRITES,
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
      preAttack: "Guts/habilities/airSlash/one",
      preKick: "Guts/habilities/airSlash/one",
      attack: "Guts/attacks/attack",
      punch: "Guts/attacks/attack",
      kick: "Guts/attacks/attack",
      lowKick: "Guts/attacks/attack",
      blockAttack: "Guts/attacks/attack",
      crit: "Guts/attacks/crit",
    },
  },
  escanorAxe: {
    fallback: "Escanor/idle/idleTransformingEscanor",
    states: {
      escanorPreCut: "Escanor/attacks/preAttackEscanor",
      escanorCut: "Escanor/attacks/preAttack",
      escanorInvokSun: "Escanor/habilities/domainExpansion/invokSunEscanor",
      escanorSentence: "Escanor/habilities/domainExpansion/sentenceEscanor",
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
  // Só existe a pose parada da armadura; as demais estão em IMAGENS_FALTANDO/personagens/samurion.md.
  berserkerArmor: {
    fallback: "Guts/idle/berserkArmor",
    states: GUTS_SKILL_SPRITES,
  },
};

/**
 * Golpe que cada arma dá no ar para fazer o grimório aparecer (issue #341):
 * o martelo bate, a espada e o machado cortam.
 */
const SAMUEL_SUMMON_SPRITES: Partial<Record<SamuelSpriteSetId, string>> = {
  dianeHammer: "invokGrimory/withHammer",
  gutsSword: "Guts/attacks/attack",
  escanorAxe: "Escanor/attacks/preAttack",
};

const SUMMON_SUFFIX = ":grimoire";

/**
 * Marca a arma como "invocando o grimório". Viaja no mesmo campo `weapon` que o
 * sprite já recebe, então o parceiro/oponente online vê a invocação sem uma
 * mensagem nova.
 */
export function toSamuelSummonPose(weapon: SamuelWeapon): string {
  return `${weapon}${SUMMON_SUFFIX}`;
}

export function isSamuelSummonPose(weapon?: string): boolean {
  return weapon?.endsWith(SUMMON_SUFFIX) ?? false;
}

function isSamuelSpriteSet(
  weapon: string | undefined,
): weapon is SamuelSpriteSetId {
  return weapon != null && weapon in SAMUEL_BATTLE_SPRITES;
}

const SAMUEL_IDLE_FRAMES: Partial<
  Record<SamuelSpriteSetId, readonly string[]>
> = {
  // O conjunto da Diane tem o ciclo idle1 → idle2 → idle3 na pasta `idle/`.
  dianeHammer: ["idle1", "idle2", "idle3"],
};

/** Sequência idle da arma do Samuel, ou null quando a arte não tem variações. */
export function getSamuelIdleFrames(
  weapon?: string,
): readonly string[] | null {
  const base =
    weapon && isSamuelSummonPose(weapon)
      ? weapon.slice(0, -SUMMON_SUFFIX.length)
      : weapon;
  const set = isSamuelSpriteSet(base) ? base : DEFAULT_SAMUEL_WEAPON;
  return SAMUEL_IDLE_FRAMES[set] ?? null;
}

/** Arquivo (sem extensão) da pose do Samuel com a arma na mão. */
export function getSamuelBattleSprite(
  state: PlayerState,
  weapon?: string,
): string {
  if (weapon && isSamuelSummonPose(weapon)) {
    const base = weapon.slice(0, -SUMMON_SUFFIX.length);
    const summon = isSamuelSpriteSet(base) && SAMUEL_SUMMON_SPRITES[base];
    if (summon) return summon;
  }

  const set =
    SAMUEL_BATTLE_SPRITES[
      isSamuelSpriteSet(weapon) ? weapon : DEFAULT_SAMUEL_WEAPON
    ];
  return set.states[state] ?? set.fallback;
}
