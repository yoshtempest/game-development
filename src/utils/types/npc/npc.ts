import type { NpcAiState } from "./npcAi";

export type NPCDirection = "right" | "left";

/**
 * - `frenzy`: status dobrados (Edson depois do grito).
 * - `untouchable`: fora de alcance, nenhum golpe entra (Rei Piu no trono).
 * - `windup`: preparando o golpe pesado (`gameRules/battle/npc/npcPressure`).
 * - `strike`: preparando o golpe comum (`gameRules/npc/meleeWindup`).
 * - `unparryable`: preparando um golpe que o parry não para (agarrão).
 * - `guard`: guarda erguida, vai contra-atacar.
 * - `fury`: chefe com pouca vida, ataca mais rápido.
 */
export type NpcTrait =
  | "frenzy"
  | "untouchable"
  | "windup"
  | "strike"
  | "unparryable"
  | "guard"
  | "fury";

export type NPCBattleState = {
  x: number;
  y: number;
  state:
    | "idle"
    | "walk"
    | "default"
    | "hit"
    | "jumping"
    | "pitch"
    | "inAir"
    | "falling"
    | "airAttack"
    | "preAttack"
    | "preJump"
    | "attack"
    | "inJump"
    | "jumpAttack"
    | "block"
    | "meleeAttack"
    | "rangedAttack"
    | "get"
    | "throw"
    | "startDash"
    | "inDash"
    | "startThrow"
    | "throwing"
    | "throwed"
    | "startSpin"
    | "inSpin"
    | "finishSpin"
    | "preMove"
    | "run"
    | "slap"
    | "push"
    | "meditating"
    | "flying"
    | "landing"
    | "laser"
    | "debuff"
    | "throwPapers"
    | "charging"
    | "invoking"
    | "dig"
    | "entering"
    | "entered"
    | "fall"
    | "giveMeMyPower"
    | "jump"
    | "prePunch"
    | "punch"
    | "preKick"
    | "kick"
    | "compress"
    | "combine"
    | "problem"
    | "taBom"
    | "nuke"
    | "smell"
    | "yelling";
  direction: NPCDirection;
  /** Condição especial em vigor (ver `gameRules/battle/npc/npcGuard`). */
  trait?: NpcTrait;
  /** Condição que continua valendo por baixo do aviso de golpe (`frenzy`). */
  heldTrait?: NpcTrait;
  /** Aumento temporário do sprite, por cima da escala do NPC. Ausente = 1. */
  scale?: number;
  jumpLandingX?: number;
  /** Oculta o NPC (ex: alfa cavando no subsolo). Persiste até ser limpo. */
  hidden?: boolean;
  /**
   * Quantos knockbacks o NPC já sofreu. Só cresce; o renderer compara com o
   * valor anterior para mostrar `pushed.webp` (`usePushedPose`).
   */
  pushCount?: number;

  ai?: NpcAiState;
};
