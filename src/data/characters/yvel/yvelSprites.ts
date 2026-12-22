import type { YvelWeapon } from "@/data/characters/yvel/yvelWeapons";

/**
 * Kit único de sprites do Yvel, sempre de mãos vazias: a arma é desenhada por
 * cima (veja `weaponPlacements/`). Caminhos relativos a `yvel/inFight/`, sem
 * extensão.
 */
export const YVEL_SPRITE_FILES = {
  idle: "idle/idle",
  idleCrounched: "idle/idleCrounched",
  walk: "movement/walk",
  run: "movement/run",
  walkCrounched: "movement/walkCrounched",
  jump: "jump/jump",
  falling: "jump/falling",
  blocked: "blocked",
  blockedWithSpear: "blockedWithSpear",
  attack: "attacks/attack",
  fallingAttack: "attacks/fallingAttack",
  pistol: "attacks/pistol",
  slingshot: "attacks/slingshot",
  preAttackBow: "attacks/preAttackBow",
  attackBow: "attacks/attackBow",
  throw: "habilities/throwArm/throw",
  copying: "habilities/copyArm/copying",
  preKick: "habilities/kick/preKick",
  kickOne: "habilities/kick/one",
  kickTwo: "habilities/kick/two",
} as const;

export type YvelSprite = keyof typeof YVEL_SPRITE_FILES;

/** Pose do golpe básico por arma: as de fogo miram, o arco puxa a corda. */
const YVEL_ATTACK_SPRITES: Partial<
  Record<YvelWeapon, { windup: YvelSprite; hit: YvelSprite }>
> = {
  withPistol: { windup: "pistol", hit: "pistol" },
  withColt: { windup: "pistol", hit: "pistol" },
  withSniper: { windup: "slingshot", hit: "slingshot" },
  withBow: { windup: "preAttackBow", hit: "attackBow" },
  withKunais: { windup: "throw", hit: "throw" },
};

/** Armas de haste bloqueiam com as duas mãos no cabo. */
const SHAFT_WEAPONS: ReadonlySet<YvelWeapon> = new Set<YvelWeapon>([
  "withSpear",
  "withStaff",
  "withAxe",
  "withHammer",
  "withScythe",
  "withLongSword",
]);

const YVEL_STATE_SPRITES: Partial<Record<PlayerState, YvelSprite>> = {
  idleCrounched: "idleCrounched",
  walk: "walk",
  preWalk: "walk",
  run: "run",
  preRun: "run",
  dash: "run",
  walkCrounched: "walkCrounched",
  preJump: "jump",
  jump: "jump",
  airGrab: "jump",
  falling: "falling",
  fallingAttack: "fallingAttack",
  preKick: "preKick",
  kick: "kickOne",
  lowKick: "kickOne",
  airKick: "kickTwo",
  throwArm: "throw",
  copyArm: "copying",
};

const WINDUP_STATES: ReadonlySet<PlayerState> = new Set<PlayerState>([
  "preAttack",
  "preAbility",
  "preAbility2",
  "preAbilityInAir",
]);

const HIT_STATES: ReadonlySet<PlayerState> = new Set<PlayerState>([
  "attack",
  "crit",
  "punch",
  "hook",
  "blockAttack",
  "ability",
  "abilityInAir",
  "abilityInAirFinish",
]);

/** Sprite do kit para o estado. Estado sem arte própria usa o `idle`. */
export function getYvelSprite(state: PlayerState, weapon?: string): YvelSprite {
  const attack = weapon ? YVEL_ATTACK_SPRITES[weapon as YvelWeapon] : undefined;
  if (WINDUP_STATES.has(state)) return attack?.windup ?? "attack";
  if (HIT_STATES.has(state)) return attack?.hit ?? "attack";
  if (state === "blocked") {
    return SHAFT_WEAPONS.has(weapon as YvelWeapon)
      ? "blockedWithSpear"
      : "blocked";
  }
  return YVEL_STATE_SPRITES[state] ?? "idle";
}

const SPRITE_BY_FILE = new Map<string, YvelSprite>(
  (Object.keys(YVEL_SPRITE_FILES) as YvelSprite[]).map((sprite) => [
    YVEL_SPRITE_FILES[sprite],
    sprite,
  ]),
);

/**
 * Descobre o sprite do kit pela imagem que está de fato na tela. Partir da
 * imagem, e não do estado, mantém arma e corpo juntos quando o sprite é
 * trocado por fora do estado: retrato de vitória/derrota não é do kit e
 * devolve null, e a arma some com ele.
 *
 * O `\/+` cobre a barra dupla que o `playerPath` gera com caminho iniciado em
 * `/`.
 */
export function getYvelSpriteFromSrc(src: string): YvelSprite | null {
  const file = /\/player\/+yvel\/inFight\/(.+)\.webp$/.exec(src)?.[1];
  return (file && SPRITE_BY_FILE.get(file)) || null;
}
