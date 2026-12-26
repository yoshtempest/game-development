/**
 * Estado de IA por NPC dentro de `NPCBattleState`.
 *
 * Cada entrada é o contrato de fase mantido pelo service de ataque
 * correspondente; o estado de runtime só precisa referenciá-lo.
 */
export type NpcAiState = {
  slimita?: {
    state: "idle" | "air" | "resting";
    startTime: number;
    targetX: number;
    lastPullThrow: number;
    lastMeleeAttack: number;
    lastRangedAttack: number;
    phase1HopState: "ground" | "jumping";
    phase1HopStart: number;
    phase1HopStartX: number;
    phase1BaseY: number;
    phase1DashState: "idle" | "dashing";
    phase1DashStart: number;
    phase1DashStartX: number;
    phase1DashTargetX: number;
    phase1DashHitDone: boolean;
  };
  deise?: {
    knownPhase: number;
    lastStaffThrow: number;
    lastSummon: number;
    lastAction: number;
    dashState: "idle" | "windUp" | "dashing" | "postDash";
    dashStart: number;
    dashStartX: number;
    dashDirection: "left" | "right";
    dashEndX: number;
    dashElapsed: number;
    lastDashTick: number;
    lastDash: number;
    lastDashDamage: number;
    postDashStart: number;
  };
  hungryKing?: {
    knownPhase: number;
    hasSummoned: boolean;
    jumpState: "idle" | "jumping" | "inJump" | "jumpAttack";
    jumpStartTime: number;
    jumpTargetX: number;
    lastJump: number;
    landingTime: number;
    summonEndTime: number;
    burstState: "idle" | "windup";
    burstStartTime: number;
    lastBurst: number;
    lastSpriteState?: string;
  };
  vandinha?: {
    lastMeleeAttack: number;
    lastRangedAttack: number;
  };
  /**
   * Rick Tóxico: alterna a cor do frasco a cada arremesso e guarda a nuvem
   * de fumaça deixada pelo último frasco que acertou. A fumaça é posicional
   * (`smokeX`) para o jogador poder sair dela em vez de tomar todos os ticks.
   */
  rickToxico?: {
    nextFlask: "pinkFlask" | "yellowFlask";
    lastThrow: number;
    smokeX: number;
    smokeUntil: number;
    lastSmokeTick: number;
    skill: import("@/services/npc/attacks/rickToxico/skills").RickSkillState;
  };
  /** Objetos e feixe que os golpes puseram em cena (`Entities/NpcArena`). */
  arena?: import("@/utils/types/npc/arena").NpcArena;
  jhowsimar?: {
    attackCount: number;
    grabPhase: "get" | "throw" | null;
    startTime: number;
    meleeUntil: number;
  };
  vigiaJoao?: {
    hitCount: number;
    pushUntil: number;
  };
  vigiaJoaquim?: {
    lastShush: number;
    shushUntil: number;
  };
  vigiaLando?: {
    dashPhase: "idle" | "windUp" | "dashing";
    phaseStart: number;
    dashStartX: number;
    dashTargetX: number;
    dashHitDone: boolean;
    lastDash: number;
  };
  hungryDeath?: {
    grabPhase: "grabbing" | null;
    grabStartTime: number;
    attackCount: number;
    lastMeleeAttack: number;
    lastGrabEndTime: number;
    /** Edson (alfa, #675): começo do farejar e do grito, e fim da fúria. */
    smellAt?: number;
    yellAt?: number;
    frenzyUntil?: number;
  };
  reiPiu?: import("@/services/npc/attacks/piupiu").ReiPiuAI;
  strongestMan?: { strikes: number };
  devourer?: { bornAt: number; growth: number };
  goat?: {
    jumpState: "idle" | "jumping" | "inJump" | "jumpAttack";
    jumpStartTime: number;
    jumpTargetX: number;
    lastJump: number;
    landingTime: number;
    lastSpriteState?: string;
    lastMeleeAttack: number;
  };
  maurao?: {
    knownPhase: number;
    dashState: "idle" | "windUp" | "dashing" | "postDash";
    dashStart: number;
    dashStartX: number;
    dashTargetX: number;
    dashHitDone: boolean;
    lastMeleeAttack: number;
    postDashStart: number;
    throwState: "idle" | "startThrow" | "throwing" | "throwed";
    throwStart: number;
    lastRangedAttack: number;
    spinState: "idle" | "spinning" | "resting";
    spinStart: number;
    spinRestStart: number;
    lastSpinHit: number;
    spinHitCount: number;
  };
  maugrelo?: import("@/services/npc/attacks/maugrelo/state").MaugreloAI;
  otherSelf?: import("@/services/npc/attacks/otherSelf").OtherSelfAI;
  evilMorty?: import("@/services/npc/attacks/evilMorty/state").EvilMortyAI;
  doofusJerry?: import("@/services/npc/attacks/doofusJerry").DoofusJerryAI;
  hungryDog?: import("@/services/npc/attacks/hungryDog/state").HungryDogAI;
  denis?: import("@/services/npc/attacks/denis/state").DenisAI;
  manim?: import("@/services/npc/attacks/manim/state").ManimAI;
  neimito?: import("@/services/npc/attacks/neimito").NeimitoAI;
  planetarySisters?: import("@/services/npc/attacks/planetarySisters/state").PlanetarySistersAI;
  sistersFusion?: import("@/services/npc/attacks/planetarySisters/fusion").FusionAI;
  /**
   * Cooldown do cuspe ácido do hungryDog comum. Separado do `lastAttackRef`
   * para o cuspe não atrasar a mordida quando o jogador se aproxima.
   */
  hungryDogSpit?: { current: number };
};
