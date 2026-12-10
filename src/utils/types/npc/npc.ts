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

  ai?: {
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
    };
    jhowsimar?: {
      attackCount: number;
      grabPhase: "get" | "throw" | null;
      startTime: number;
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
    };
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
    evilMorty?: import("@/services/npc/attacks/evilMorty/state").EvilMortyAI;
    hungryDog?: import("@/services/npc/attacks/hungryDog/state").HungryDogAI;
    denis?: import("@/services/npc/attacks/denis/state").DenisAI;
    manim?: import("@/services/npc/attacks/manim/state").ManimAI;
    neimito?: import("@/services/npc/attacks/neimito").NeimitoAI;
    planetarySisters?: import("@/services/npc/attacks/planetarySisters/state").PlanetarySistersAI;
    /**
     * Cooldown do cuspe ácido do hungryDog comum. Separado do `lastAttackRef`
     * para o cuspe não atrasar a mordida quando o jogador se aproxima.
     */
    hungryDogSpit?: { current: number };
  };
};
