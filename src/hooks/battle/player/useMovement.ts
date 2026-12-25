import { useRef, useEffect, useMemo } from "react";
import type { RefObject } from "react";
import {
  moveLeftBattle,
  moveRightBattle,
  dashLeftBattle,
  dashRightBattle,
  blockStart,
  blockEnd,
  idleBattle,
  crouchToggle,
  isPlayerAttackHolding,
} from "@/gameRules/movement/battle";

import type { ParryTaps } from "@/gameRules/battle/parry";
import { canJump } from "@/gameRules/movement/state";
import { isHorizontallyBlocked } from "@/gameRules/battle/obstacles";
import { DASH_DURATION, DASH_INTERVAL } from "@/gameRules/movement/constants";
import { PLAYER_JUMP_FORCE } from "@/gameRules/movement/constants";
import {
  useBattleGravity,
  type CollisionParams,
} from "@/hooks/battle/utilities/useGravity";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { getSkillTree } from "@/data/passiveSkills";
import {
  isPlayerFrozen,
  isPlayerParalyzed,
} from "@/gameRules/battle/status/statusEffects";
import type { EmatronComboApi } from "@/hooks/battle/player/characters/ematron/useCombo";
import type { BasicComboApi } from "@/hooks/battle/player/basicCombo/useBasicCombo";
import { usesBasicCombo } from "@/gameRules/battle/basicCombo";
import { isWalkingOnGround } from "@/gameRules/battle/playerStates/isWalkingOnGround";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import { hasRequiredLevel } from "@/gameRules/player/abilityUnlock";
import { useIsPvpBattle } from "@/hooks/battle/useIsPvpBattle";
import {
  clearGameInterval,
  setGameInterval,
  type GameIntervalId,
} from "@/utils/gameTicker";

const PLAYER_COLLISION_W = 30;
const PLAYER_COLLISION_H = 50;

/**
 * Chave do sprite do combo do ematron para o gate de "uma instância de dano
 * por sprite": os windups (preAttack/airGrab/jump/falling) mapeiam para o golpe
 * que estão apresentando, para que presses repetidos dentro do MESMO golpe
 * sejam ignorados.
 */
function ematronComboSpriteKey(state: PlayerState, combo: EmatronComboApi) {
  if (ALL_PREDICATES.isAirMelee(state)) return "airKick";
  if (ALL_PREDICATES.isAirFalling(state)) return "airKick";
  if (state === "preAttack") {
    const step = combo.steps[combo.stepIndexRef.current] ?? combo.steps[0];
    return step?.state ?? "idle";
  }
  return state;
}

export function useBattleMovement(
  setPlayer: React.Dispatch<React.SetStateAction<Player>>,
  collisionRef: React.RefObject<CollisionParams>,
  lastBlockPressRef: React.RefObject<number>,
  playerModeRef?: RefObject<PlayerMode>,
  freezeActionsUntilRef?: React.RefObject<number>,
  honoredRiseStartRef?: RefObject<number>,
  honoredRiseStartYRef?: RefObject<number>,
  honoredFallRef?: RefObject<boolean>,
  forcePunchRef?: RefObject<boolean>,
  ematronCombo?: EmatronComboApi,
  playerRef?: RefObject<Player>,
  genkiDamaRiseStartRef?: RefObject<number>,
  genkiDamaRiseStartYRef?: RefObject<number>,
  natsukiPunchRef?: RefObject<boolean>,
  specialIntroLockRef?: RefObject<boolean>,
  basicCombo?: BasicComboApi,
  parryTapsRef?: RefObject<ParryTaps>,
) {
  const isPvp = useIsPvpBattle();
  const leftIntervalRef = useRef<GameIntervalId | null>(null);
  const rightIntervalRef = useRef<GameIntervalId | null>(null);
  const dashIntervalRef = useRef<GameIntervalId | null>(null);
  const idleTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const downLockRef = useRef(false);
  const downTapRef = useRef(0);
  const isJumping = useRef(false);
  const hasDoubleJumped = useRef(false);
  const hasUsedFallingAttack = useRef(false);
  /** Terceiro pulo em sequência: só existe com `player.swift`. */
  const hasTripleJumped = useRef(false);

  /**
   * Trava de ação compartilhada: habilidade/explosão em andamento
   * (`freezeActionsUntilRef`) ou intro de habilidade na tela
   * (`specialIntroLockRef`). O intro trava TODO personagem, qualquer que seja a
   * habilidade: andar durante ele tirava o player do `idle` e a ativação, no
   * fim do intro, abortava — só o overlay aparecia e o golpe nunca saía.
   */
  const isActionFrozen = () =>
    !!specialIntroLockRef?.current ||
    (!!freezeActionsUntilRef?.current &&
      freezeActionsUntilRef.current > Date.now());

  const { progress } = useCharacterProgress();
  const progressRef = useLatestRef(progress);

  const jumpForce = PLAYER_JUMP_FORCE;

  useBattleGravity(
    setPlayer,
    collisionRef,
    hasDoubleJumped,
    hasUsedFallingAttack,
    playerModeRef,
    honoredRiseStartRef,
    honoredRiseStartYRef,
    honoredFallRef,
    genkiDamaRiseStartRef,
    genkiDamaRiseStartYRef,
  );

  const idleTimeout = useMemo(() => idleTimeoutRef.current, []);
  useEffect(() => {
    const left = leftIntervalRef.current;
    const right = rightIntervalRef.current;
    const dash = dashIntervalRef.current;
    const timeout = idleTimeout;
    return () => {
      if (left) clearGameInterval(left);
      if (right) clearGameInterval(right);
      if (dash) clearGameInterval(dash);
      if (timeout) clearTimeout(timeout);
    };
  }, [idleTimeout]);

  function checkHorizontalBlock(p: Player): boolean {
    const { map } = collisionRef.current;
    if (!map || map.obstacles.length === 0) return false;

    if (p.velY > 0) return false;

    const playerLeft = p.x - PLAYER_COLLISION_W / 2;
    const playerTop = p.y - PLAYER_COLLISION_H;
    const playerRight = p.x + PLAYER_COLLISION_W / 2;
    const playerBottom = p.y;

    return isHorizontallyBlocked(
      playerLeft,
      playerTop,
      playerRight,
      playerBottom,
      map.obstacles,
    );
  }

  function startMoveInterval(
    intervalRef: React.RefObject<GameIntervalId | null>,
    stepFn: (p: Player) => Player,
  ) {
    if (intervalRef.current) return;

    intervalRef.current = setGameInterval(() => {
      if (isActionFrozen()) return;
      if ((parryTapsRef?.current.plantedUntil ?? 0) > Date.now()) return;
      setPlayer((p) => {
        if (isPlayerAttackHolding(p)) return p;
        const moved = stepFn(p);
        if (checkHorizontalBlock(moved)) return p;
        return moved;
      });
    }, 30);
  }

  function stopMoveInterval(
    intervalRef: React.RefObject<GameIntervalId | null>,
  ) {
    if (intervalRef.current) {
      clearGameInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIdleIfNotMoving();
  }

  function startMoveLeft() {
    if (isActionFrozen()) return;
    startMoveInterval(leftIntervalRef, (p) =>
      moveLeftBattle(p, (progressRef.current[p.character]?.sleep ?? 0) > 0),
    );
  }

  function stopMoveLeft() {
    stopMoveInterval(leftIntervalRef);
  }

  function startMoveRight() {
    if (isActionFrozen()) return;
    startMoveInterval(rightIntervalRef, (p) =>
      moveRightBattle(p, (progressRef.current[p.character]?.sleep ?? 0) > 0),
    );
  }

  function stopMoveRight() {
    stopMoveInterval(rightIntervalRef);
  }

  function setIdleIfNotMoving() {
    if (isActionFrozen()) return;
    if (!leftIntervalRef.current && !rightIntervalRef.current) {
      setPlayer((p) => idleBattle(p));
    }
  }

  function moveUpBattle() {
    if (isActionFrozen()) return;
    if (!canJump(isJumping.current)) return;

    setPlayer((p) => {
      if (isPlayerAttackHolding(p)) return p;
      if (isPlayerFrozen(p)) return p;
      if (ALL_PREDICATES.isInvulnerable(p.state)) return p;

      // Machine Gama flutuando: quem controla a altura são os propulsores.
      if (p.machineGamaControl && p.machineGamaThrusters) return p;

      const tree = getSkillTree(p.character);
      const skill = tree.skills.find((s) => s.id === "doubleJump");
      const level = progressRef.current[p.character]?.level ?? 1;
      const canDoubleJump = skill
        ? hasRequiredLevel(level, skill.levelRequired, isPvp)
        : false;

      if (p.y === p.groundY) {
        hasDoubleJumped.current = false;
        hasTripleJumped.current = false;
        hasUsedFallingAttack.current = false;
        return { ...p, velY: jumpForce, state: "preJump" };
      }

      if (hasDoubleJumped.current) {
        if (!p.swift || hasTripleJumped.current) return p;
        hasTripleJumped.current = true;
      } else if (!canDoubleJump && !p.swift) {
        return p;
      }
      hasDoubleJumped.current = true;
      return { ...p, velY: jumpForce, state: "jump" };
    });

    setTimeout(() => {
      setPlayer((p) => {
        if (p.state !== "preJump") return p;
        return { ...p, state: "jump" };
      });
    }, 250);
  }

  function blockStartAction() {
    if (isActionFrozen()) return;
    if (downLockRef.current) return;
    downLockRef.current = true;
    lastBlockPressRef.current = Date.now();
    setPlayer((p) => {
      if (isPlayerAttackHolding(p)) return p;
      if (isPlayerFrozen(p)) return p;
      return blockStart(p);
    });
  }

  function blockEndAction() {
    if (!downLockRef.current) return;
    downLockRef.current = false;
    setPlayer((p) => {
      if (isPlayerAttackHolding(p)) return p;
      return blockEnd(p);
    });
  }

  function toggleCrouch() {
    if (isActionFrozen()) return;
    setPlayer((p) => {
      if (isPlayerAttackHolding(p)) return p;
      if (isPlayerFrozen(p)) return p;
      // Machine Gama flutuando: double-tap down desliga os propulsores.
      if (p.machineGamaControl && p.machineGamaThrusters) {
        const now = Date.now();
        if (now - (downTapRef?.current ?? 0) < 300) {
          downTapRef.current = 0;
          return {
            ...p,
            machineGamaThrusters: false,
            state: "falling",
            velY: 0,
          };
        }
        downTapRef.current = now;
        return p;
      }
      return crouchToggle(p);
    });
  }

  /**
   * Press do básico. O passo do combo básico genérico (#376) é decidido aqui,
   * fora do updater, a partir do snapshot `playerRef`: o `advance` mexe em
   * refs e lê o relógio, o que não pode acontecer dentro do `setPlayer`. Só o
   * press que sai do `idle` inicia um golpe do combo — mash durante a animação
   * não avança a postura —, e o updater só grava o índice no player para o
   * sprite da postura.
   */
  function attack(isLateCounter = false) {
    if (isActionFrozen()) return;

    // Contra-ataque logo após soltar o bloqueio: não é passo de combo nenhum.
    if (isLateCounter) {
      if (ematronCombo) ematronCombo.activeRef.current = false;
      if (basicCombo) basicCombo.activeRef.current = false;
      setPlayer((p) => {
        if (isPlayerFrozen(p) || isPlayerParalyzed(p)) return p;
        if (p.state !== "idle" && !isWalkingOnGround(p)) return p;
        return { ...p, state: "blockAttack" };
      });
      return;
    }

    let comboWindup: PlayerState | null = null;

    const current = playerRef?.current;
    const isEmatronAttack =
      current?.character === "ematron" && current.mode === "battle";

    if (isEmatronAttack && ematronCombo) {
      ematronCombo.activeRef.current = false;
      const state = current.state;
      const airComboActive =
        ALL_PREDICATES.isAirFalling(state) && ematronCombo.airActiveRef.current;
      const midComboDisplay =
        state === "preAttack" ||
        ALL_PREDICATES.isCombo(state) ||
        airComboActive;

      const comboEligible =
        state === "idle" || state === "attack" || midComboDisplay;

      if (
        !isPlayerFrozen(current) &&
        !isPlayerParalyzed(current) &&
        comboEligible
      ) {
        // Uma instância de dano por sprite do combo: o 1º press de um golpe em
        // exibição avança/encadeia o próximo step; presses repetidos no MESMO
        // sprite (mash/hold) são ignorados — não cortam a animação nem aplicam
        // dano extra (o handlePlayerHit também barra o caminho do cooldown).
        const spriteKey = ematronComboSpriteKey(state, ematronCombo);
        if (
          midComboDisplay &&
          ematronCombo.lastSpriteKeyRef.current === spriteKey
        ) {
          return;
        }

        const step = ematronCombo.advance(Date.now());
        ematronCombo.activeRef.current = true;
        ematronCombo.lastSpriteKeyRef.current = spriteKey;
        comboWindup = step.windupState;
      }
    }

    // Natsuki: o básico intercala kick/attack/punch. O sorteio fica fora do
    // updater de estado (nenhum side effect ali) e o `punch` deriva do windup
    // `preAttack` — o `usePlayerAnimation` resolve o `next` para `punch`
    // quando `natsukiPunchRef` está marcado. O Punho Divergente
    // (`forcePunchRef`) continua forçando o soco (`preAttack` → attack).
    let basicComboStep: number | null = null;
    if (basicCombo) {
      basicCombo.activeRef.current = false;
      const startsBasic =
        current?.mode === "battle" &&
        current.state === "idle" &&
        usesBasicCombo(current.character) &&
        !isPlayerFrozen(current) &&
        !isPlayerParalyzed(current);
      if (startsBasic) {
        basicComboStep = basicCombo.advance(Date.now());
        basicCombo.activeRef.current = true;
      }
    }

    const isNatsukiAttack = current?.character === "natsuki";
    const natsukiRolls = isNatsukiAttack && !forcePunchRef?.current;
    const natsukiRoll = natsukiRolls ? Math.random() : 1;
    const natsukiKick = natsukiRolls && natsukiRoll < 1 / 3;
    const natsukiPunch = natsukiRolls && !natsukiKick && natsukiRoll < 2 / 3;
    if (natsukiPunchRef) natsukiPunchRef.current = natsukiPunch;

    setPlayer((p) => {
      if (isPlayerFrozen(p) || isPlayerParalyzed(p)) return p;
      if (ALL_PREDICATES.isInvulnerable(p.state)) return p;

      if (isEmatronAttack && ematronCombo) {
        if (p.state === "blocked") return { ...p, state: "blockAttack" };

        if (
          p.state === "falling" &&
          !ematronCombo.airActiveRef.current &&
          !hasUsedFallingAttack.current
        ) {
          hasUsedFallingAttack.current = true;
          return { ...p, state: "fallingAttack" };
        }

        if (comboWindup != null) {
          // Buffer de combo: press durante um golpe do combo em exibição
          // (punch/hook/lowKick) não corta o sprite — o próximo step aguarda o
          // fim da animação atual no usePlayerAnimation.
          if (ALL_PREDICATES.isGroundCombo(p.state)) {
            ematronCombo.queuedStepIndexRef.current =
              ematronCombo.stepIndexRef.current;
            return p;
          }

          if (comboWindup === "jump") {
            ematronCombo.airActiveRef.current = true;
            hasUsedFallingAttack.current = false;
            hasDoubleJumped.current = false;
            return { ...p, velY: jumpForce, state: "jump" };
          }

          // Transição "limpa": nenhum golpe em exibição sendo bufferizado —
          // descarta buffer obsoleto (ex.: interrompido por dash/block/jump) e
          // entra no step diretamente (preAttack ou lowKick, ambos em solo).
          ematronCombo.queuedStepIndexRef.current = null;
          ematronCombo.airActiveRef.current = false;
          return { ...p, state: comboWindup };
        }

        return p;
      }

      if (p.state === "falling" && !hasUsedFallingAttack.current) {
        hasUsedFallingAttack.current = true;
        return { ...p, state: "fallingAttack" };
      }
      if (p.state === "blocked") return { ...p, state: "blockAttack" };
      if (!ALL_PREDICATES.isReady(p.state)) return p;
      if (p.character === "srGuaxinim") {
        return { ...p, state: "attack" };
      }
      if (p.character === "natsuki") {
        return {
          ...p,
          state: natsukiKick ? "preKick" : "preAttack",
        };
      }
      if (basicComboStep != null) {
        return { ...p, state: "preAttack", basicComboStep };
      }
      return { ...p, state: "preAttack" };
    });
  }

  /**
   * Entrada genérica da habilidade ativa do botão (SrGuaxinim/Killer Queen,
   * Laricell/Explosão de Stacks). Substituiu o antigo "special" universal: entra
   * no windup (`preAbility`) e quem tem fluxo próprio o sobrescreve em
   * `animationFlow`. No ar, a variante `preAbilityInAir` segura o personagem.
   */
  function startAbility() {
    if (isActionFrozen()) return;
    setPlayer((p) => {
      if (isPlayerFrozen(p) || isPlayerParalyzed(p)) return p;
      if (ALL_PREDICATES.isInvulnerable(p.state)) return p;
      if (ALL_PREDICATES.isAirFalling(p.state))
        return { ...p, state: "preAbilityInAir" };
      if (!ALL_PREDICATES.isReady(p.state)) return p;
      return { ...p, state: "preAbility" };
    });
  }

  function setPlayerState(state: PlayerState) {
    setPlayer((p) => {
      if (p.mode !== "battle") return p;
      return { ...p, state };
    });
  }

  function dash(direction: "left" | "right") {
    if (isActionFrozen()) return;
    if (dashIntervalRef.current) return;

    if (leftIntervalRef.current) {
      clearGameInterval(leftIntervalRef.current);
      leftIntervalRef.current = null;
    }
    if (rightIntervalRef.current) {
      clearGameInterval(rightIntervalRef.current);
      rightIntervalRef.current = null;
    }

    const steps = DASH_DURATION / DASH_INTERVAL;
    let stepCount = 0;

    const dashFn = direction === "left" ? dashLeftBattle : dashRightBattle;

    dashIntervalRef.current = setGameInterval(() => {
      stepCount++;
      setPlayer((p) => {
        if (ALL_PREDICATES.isInvulnerable(p.state)) {
          if (dashIntervalRef.current) {
            clearGameInterval(dashIntervalRef.current);
            dashIntervalRef.current = null;
          }
          return p;
        }
        if (isPlayerAttackHolding(p)) {
          if (dashIntervalRef.current) {
            clearGameInterval(dashIntervalRef.current);
            dashIntervalRef.current = null;
          }
          return p;
        }
        if (stepCount >= steps) {
          if (dashIntervalRef.current) {
            clearGameInterval(dashIntervalRef.current);
            dashIntervalRef.current = null;
          }
          return { ...p, state: "idle" };
        }
        const moved = dashFn(p);
        if (checkHorizontalBlock(moved)) {
          if (dashIntervalRef.current) {
            clearGameInterval(dashIntervalRef.current);
            dashIntervalRef.current = null;
          }
          return { ...p, state: "idle" };
        }
        return moved;
      });
    }, DASH_INTERVAL);
  }

  return {
    moveUpBattle,
    startMoveLeft,
    stopMoveLeft,
    startMoveRight,
    stopMoveRight,
    blockStart: blockStartAction,
    blockEnd: blockEndAction,
    toggleCrouch,
    attack,
    startAbility,
    dash,
    setPlayerState,
  };
}
