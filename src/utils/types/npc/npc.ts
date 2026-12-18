import type { NpcAiState } from "./npcAi";

export type NPCDirection = "right" | "left";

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
    | "nuke";
  direction: NPCDirection;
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
