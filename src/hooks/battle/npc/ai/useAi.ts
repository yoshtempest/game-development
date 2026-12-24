import type { Props } from "./types";
import { useEffect, useState, useRef, useCallback } from "react";
import { getNpcAttack } from "@/services/npc";
import { DEFAULT_CHARACTER, isCharacter } from "@/data/characters/list";
import { startRickToxicoSmoke } from "@/services/npc/attacks/rickToxico";
import { RICK_FLASK_POISON_CHANCE } from "@/data/npc/rickToxico";
import { useProjectile } from "@/hooks/battle/npc/useProjectile";
import { isParryPress } from "@/hooks/battle/npc/isParryPress";
import {
  getNpcDirection,
  getNpcState,
  applyObstacleCollision,
} from "@/gameRules/battle/npc/npcPosition";
import {
  cancelNpcMove,
  COUNTER_MULTIPLIER,
  createNpcPressure,
  getFurySpeed,
  HEAVY_HP_RATIO,
  isNpcFurious,
  stepNpcPressure,
  takePlayerHit,
  type NpcMove,
} from "@/gameRules/battle/npc/npcPressure";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import type { OnBeforeNpcHit } from "@/hooks/battle/npc/blocking/useBlocking";
import { useStableCallback } from "@/hooks/useStableCallback";
import { stepNpcVertical } from "@/gameRules/battle/npc/npcPlatform";
import type { NPCBattleState, NpcTrait } from "@/utils/types/npc/npc";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import {
  getFearX,
  getNpcMind,
  rollConfusedMiss,
} from "@/gameRules/battle/npcMind";
import { useLatestRef } from "@/hooks/useLatestRef";
import { logPlay, logStop } from "@/utils/replay/audioEventLog";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";

import {
  HONORED_ONE_FLEE_DISTANCE,
  HONORED_ONE_FLEE_STEP,
} from "@/gameRules/battle/cursedEnergy";
import { ProjectileHpConstants } from "@/data/projectile";
import {
  RANGED_ATTACK_CUE_COOLDOWN_MS,
  RANGED_ATTACK_CUE_SOUND,
} from "@/data/battle/rangedAttackCue";
import { useProximityLoopSound } from "@/hooks/battle/npc/useProximityLoopSound";
import { getTime, NPC_TIME_ID } from "@/gameRules/battle/time";

import { clampX } from "@/gameRules/movement/clampX";
import {
  pickNpcTarget,
  type NpcTarget,
} from "@/gameRules/battle/npc/targeting";
import type { NpcHitIntent } from "@/hooks/battle/coop/types";
import type { DamageKind } from "@/utils/types/battle/damageKind";
import type { NewPlayerStatus } from "@/gameRules/battle/status/statusEffects";
import {
  clampToBarrier,
  isBarrierActive,
  isInsideBarrier,
  rollBlindMiss,
} from "@/gameRules/battle/laricell/npcControl";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import { hasPoseChange } from "@/gameRules/battle/motionOnly";
import { useEagerState } from "@/hooks/useEagerState";

const AI_TICK_MS = 20;

/** O que o jogador vê em cada preparo. A recuperação não tem brilho: é a brecha. */
const MOVE_TRAITS: Partial<Record<NpcMove, NpcTrait>> = {
  windup: "windup",
  guard: "guard",
};

/**
 * Mesmo alvo = mesmo id e mesmas propriedades visíveis. Usado para não
 * re-renderizar o hook a cada tick quando o alvo não mudou de posição/estado.
 */
function isSameTarget(a: NpcTarget | null, b: NpcTarget | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.id === b.id &&
    a.x === b.x &&
    a.y === b.y &&
    a.state === b.state &&
    a.direction === b.direction &&
    a.character === b.character &&
    a.isLocal === b.isLocal &&
    a.alive === b.alive
  );
}

export function useNpcAI({
  playerX,
  playerY,
  playerState,
  playerDirection,
  playerCharacter,
  npcClass,
  onMeleeHit,
  getPlayerMaxHp,
  onProjectileHit,
  isPaused,
  npcType,
  npcPhaseRef,
  onSummon,
  onPullPlayer,
  isAlfa,
  hasMinionsRef,
  onSummonFromRight,
  onDragPlayer,
  obstacles,
  timeRef,
  npcStaggerRef,
  rootedUntilRef,
  fishingNetRef,
  honoredFleeRef,
  barrierRef,
  npcBlindRef,
  npcMindRef,
  npcHpRef,
  npcMaxHpRef,
  npcBlockedRef,
  onGrabPlayer,
  onThrowStart,
  onThrowPlayer,
  onPushPlayer,
  onRamPushPlayer,
  lastBlockPressRef,
  lastAttackPressRef,
  onGroundPaperHit,
  onPaperExplode,
  onArmorBuff,
  onLaserHit,
  onProjectileMiss,
  onStuckPaperExplode,
  onApplyDebuff,
  onSystemMessage,
  onFixedHit,
  onExecutePlayer,
  onBurstHit,
  playerProjectileRef,
  projectileHpRef,
  spawnDamageRef,
  playerCooldownRef,
  playerHitDamageRef,
  shieldReflectsRef,
  onReflectedHit,
  targets,
  localAliveRef,
  npcAuthority = true,
  onRemoteHit,
}: Props) {
  const [npc, setNpc, npcRef] = useEagerState<NPCBattleState>(
    {
      x: BATTLE_SPAWN.npc.x,
      y: BATTLE_SPAWN.npc.y,
      state: "walk",
      direction: "left",
    },
    hasPoseChange,
  );

  const [projectiles, setProjectiles, projectilesRef] = useEagerState<
    Projectile[]
  >([]);
  const [forceIdle, setForceIdle] = useState(false);

  // ── Alvo do co-op ────────────────────────────────────────────────────────
  // `targets` muda a 10–20 Hz; o alvo escolhido é guardado em state para o
  // `useProjectile` (que precisa da posição do alvo) e em ref para os
  // callbacks de golpe decidirem se o hit é local ou remoto.
  const [activeTarget, setActiveTarget] = useEagerState<NpcTarget | null>(
    null,
  );
  const targetsRef = useLatestRef(targets ?? []);
  const currentTargetRef = useRef<NpcTarget | null>(null);
  const onRemoteHitRef = useLatestRef(onRemoteHit);
  const npcAuthorityRef = useLatestRef(npcAuthority);

  // O alvo local pode cair sem a lista de `targets` ser reconstruída no mesmo
  // render; o ref de vida é a fonte mais nova para descartar o aggro.
  const getEffectiveTargets = useCallback((): NpcTarget[] => {
    const list = targetsRef.current;
    const localAlive = localAliveRef?.current;
    if (localAlive == null) return list;
    return list.map((target) =>
      target.isLocal && target.alive !== localAlive
        ? { ...target, alive: localAlive }
        : target,
    );
  }, [localAliveRef, targetsRef]);

  const activeProjectile = projectiles[0] ?? null;
  const projectileRef = useLatestRef(activeProjectile);
  const projectileSpawnedRef = useRef(false);
  const attackSoundPlayedRef = useRef(false);
  const lastRangedCueRef = useRef(0);
  /**
   * Adiciona (ou limpa) projéteis do NPC. Marca `projectileSpawnedRef` para o
   * tick da IA saber que houve disparo e decidir se toca o aviso sonoro.
   */
  const setProjectile = useCallback(
    (p: Projectile | null) => {
      if (p == null) {
        setProjectiles([]);
        return;
      }
      projectileSpawnedRef.current = true;
      // A vida sai da natureza do projétil: um disparo mágico não custa o
      // mesmo número de golpes que um físico contra a mesma armadura.
      const hp =
        projectileHpRef?.current?.[p.damageType ?? "physical"] ??
        ProjectileHpConstants.DEFAULT_HP;
      setProjectiles((prev) => [...prev, { ...p, hp, maxHp: hp }]);
    },
    [projectileHpRef, setProjectiles],
  );
  const playerXRef = useLatestRef(playerX);
  const playerYRef = useLatestRef(playerY);
  const playerStateRef = useLatestRef(playerState);
  const playerDirectionRef = useLatestRef(playerDirection);
  const playerCharacterRef = useLatestRef(
    isCharacter(playerCharacter) ? playerCharacter : DEFAULT_CHARACTER,
  );
  const forceIdleRef = useLatestRef(forceIdle);
  const isPausedRef = useLatestRef(isPaused);
  const npcTypeRef = useLatestRef(npcType);
  const onProjectileHitRef = useLatestRef(onProjectileHit);
  const onMeleeHitRef = useLatestRef(onMeleeHit);
  const onSummonRef = useLatestRef(onSummon);
  const onPullPlayerRef = useLatestRef(onPullPlayer);
  const isAlfaRef = useLatestRef(isAlfa);
  const onSummonFromRightRef = useLatestRef(onSummonFromRight);
  const onDragPlayerRef = useLatestRef(onDragPlayer);
  const lastAttackRef = useRef(0);
  const summonTimerRef = useRef(0);
  const pressureRef = useRef(createNpcPressure());
  /** Quanto o relógio do NPC já se adiantou na fúria, em ms. */
  const furyLeadRef = useRef(0);
  const npcClassRef = useLatestRef(npcClass);
  const getPlayerMaxHpRef = useLatestRef(getPlayerMaxHp);
  const obstaclesRef = useLatestRef(obstacles ?? []);
  /**
   * Velocidade vertical do NPC em mapa com obstáculos. Fica em ref (e não no
   * `NPCBattleState`) porque só a física de plataforma do host a usa — o
   * snapshot do co-op e o rewind já carregam o `y` resultante.
   */
  const npcVelYRef = useRef(0);

  const { playSound, stopSound } = useSoundEffects();
  /**
   * `playSound` gravado no replay. Marca `attackSoundPlayedRef` para que um
   * NPC que já tem som próprio de disparo (Maugrelo, Hungry King…) não ganhe
   * o aviso genérico de ataque à distância por cima.
   */
  const loggedPlaySound = useCallback(
    (sound: Parameters<typeof playSound>[0], loop?: boolean) => {
      attackSoundPlayedRef.current = true;
      logPlay(sound, loop);
      playSound(sound, loop);
    },
    [playSound],
  );
  const onGrabPlayerRef = useLatestRef(onGrabPlayer);
  const onThrowStartRef = useLatestRef(onThrowStart);
  const onThrowPlayerRef = useLatestRef(onThrowPlayer);
  const onPushPlayerRef = useLatestRef(onPushPlayer);
  const onRamPushPlayerRef = useLatestRef(onRamPushPlayer);

  const onProjectileDestroyed = useCallback(() => {
    playSound("projectileHit");
    logPlay("projectileHit");
  }, [playSound]);
  const onGroundPaperHitRef = useLatestRef(onGroundPaperHit);
  const onPaperExplodeRef = useLatestRef(onPaperExplode);
  const onArmorBuffRef = useLatestRef(onArmorBuff);
  const onLaserHitRef = useLatestRef(onLaserHit);
  const onProjectileMissRef = useLatestRef(onProjectileMiss);
  const onStuckPaperExplodeRef = useLatestRef(onStuckPaperExplode);
  const onApplyDebuffRef = useLatestRef(onApplyDebuff);
  const onSystemMessageRef = useLatestRef(onSystemMessage);
  const onFixedHitRef = useLatestRef(onFixedHit);
  const onExecutePlayerRef = useLatestRef(onExecutePlayer);
  const onBurstHitRef = useLatestRef(onBurstHit);

  // ── Roteamento de golpes (co-op) ─────────────────────────────────────────
  // A IA é autoritativa no líder. Se o alvo selecionado é o jogador remoto, o
  // golpe vira uma intenção enviada ao cliente dono; o líder não aplica nada
  // localmente. Golpes de área são a exceção: acertam todos os vivos.
  const routeSingle = useCallback(
    (hit: Omit<NpcHitIntent, "to">) => {
      const target = currentTargetRef.current;
      if (!target || target.isLocal) return false;
      onRemoteHitRef.current?.({ ...hit, to: target.id });
      return true;
    },
    [onRemoteHitRef],
  );

  const routeArea = useCallback(
    (hit: Omit<NpcHitIntent, "to">) => {
      const list = getEffectiveTargets();
      if (list.length === 0) return true;
      let localAlive = false;
      for (const target of list) {
        if (target.isLocal) {
          localAlive = target.alive;
          continue;
        }
        if (target.alive) {
          onRemoteHitRef.current?.({ ...hit, to: target.id, area: true });
        }
      }
      return localAlive;
    },
    [getEffectiveTargets, onRemoteHitRef],
  );

  /**
   * NPC cego (Bomba de Fumaça) erra o golpe: o "miss" sai sobre o alvo e o
   * golpe não é roteado nem aplicado. Só cobre os golpes de alvo único
   * (melee e projétil) — área não depende de mira.
   */
  const blindMiss = useCallback((): boolean => {
    const now = Date.now();
    const missed =
      rollBlindMiss(
        npcBlindRef?.current ?? null,
        npcRef.current.x,
        now,
        Math.random,
      ) || rollConfusedMiss(npcMindRef?.current, now, Math.random);
    if (!missed) {
      return false;
    }
    const target = currentTargetRef.current;
    spawnDamageRef?.current?.(
      0,
      target?.x ?? playerXRef.current,
      target?.y ?? playerYRef.current,
      "miss",
    );
    return true;
  }, [
    npcBlindRef,
    npcMindRef,
    npcRef,
    spawnDamageRef,
    playerXRef,
    playerYRef,
  ]);

  const handleMeleeHit = useCallback(
    (
      multiplier?: number,
      damageKind?: DamageKind,
      bypassCooldown?: boolean,
    ) => {
      if (blindMiss()) return;
      if (routeSingle({ source: "melee", multiplier, damageKind })) return;
      onMeleeHitRef.current?.(multiplier, damageKind, bypassCooldown);
    },
    [blindMiss, routeSingle, onMeleeHitRef],
  );

  const handleProjectileHit = useCallback(
    (damageKind?: DamageKind) => {
      if (blindMiss()) return;
      if (routeSingle({ source: "ranged", damageKind })) return;
      onProjectileHitRef.current?.(damageKind);
    },
    [blindMiss, routeSingle, onProjectileHitRef],
  );

  const handlePullPlayer = useCallback(
    (x: number) => {
      if (routeSingle({ source: "pull", npcX: x })) return;
      onPullPlayerRef.current?.(x);
    },
    [routeSingle, onPullPlayerRef],
  );

  const handlePushPlayer = useCallback(
    (x: number) => {
      if (routeSingle({ source: "push", npcX: x })) return;
      onPushPlayerRef.current?.(x);
    },
    [routeSingle, onPushPlayerRef],
  );

  const handleRamPushPlayer = useCallback(
    (direction: "left" | "right", toX: number) => {
      if (routeSingle({ source: "ram", direction, toX })) return;
      onRamPushPlayerRef.current?.(direction, toX);
    },
    [routeSingle, onRamPushPlayerRef],
  );

  const handleGrabPlayer = useCallback(
    (flipped: boolean) => {
      if (routeSingle({ source: "grab", flipped })) return;
      onGrabPlayerRef.current?.(flipped);
    },
    [routeSingle, onGrabPlayerRef],
  );

  const handleThrowStart = useCallback(
    (npcX: number, direction: "left" | "right") => {
      if (routeSingle({ source: "throwStart", npcX, direction })) return;
      onThrowStartRef.current?.(npcX, direction);
    },
    [routeSingle, onThrowStartRef],
  );

  const handleThrowPlayer = useCallback(
    (multiplier: number) => {
      if (routeSingle({ source: "throw", multiplier })) return;
      onThrowPlayerRef.current?.(multiplier);
    },
    [routeSingle, onThrowPlayerRef],
  );

  const handleDragPlayer = useCallback(
    (npcX: number, npcY: number) => {
      if (routeSingle({ source: "drag", npcX, npcY, amount: 1 })) return;
      onDragPlayerRef.current?.(npcX, npcY);
    },
    [routeSingle, onDragPlayerRef],
  );

  const handleBurstHit = useCallback(
    (pushDir: number) => {
      if (!routeArea({ source: "burst", pushDir })) return;
      onBurstHitRef.current?.(pushDir);
    },
    [routeArea, onBurstHitRef],
  );

  const handleGroundPaperHit = useCallback(() => {
    if (!routeArea({ source: "throw", multiplier: 2 })) return;
    onGroundPaperHitRef.current?.();
  }, [routeArea, onGroundPaperHitRef]);

  const handleStuckPaperExplode = useCallback(() => {
    if (!routeArea({ source: "unblockable", amount: 2 })) return;
    onStuckPaperExplodeRef.current?.();
  }, [routeArea, onStuckPaperExplodeRef]);

  const handleLaserHit = useCallback(
    (npcX?: number) => {
      if (!routeArea({ source: "laser", amount: 1, npcX })) return;
      onLaserHitRef.current?.(npcX);
    },
    [routeArea, onLaserHitRef],
  );

  const handleFixedHit = useCallback(
    (amount: number) => {
      if (!routeArea({ source: "fixed", amount })) return;
      onFixedHitRef.current?.(amount);
    },
    [routeArea, onFixedHitRef],
  );

  /**
   * Golpe pesado: um alvo só, ao contrário do `handleFixedHit`. A investida
   * (dash) atravessa, como no melee.
   */
  const handleHeavyHit = useCallback(
    (targetState: PlayerState) => {
      if (ALL_PREDICATES.isDashing(targetState) || blindMiss()) return;
      const amount = Math.max(
        1,
        Math.round(getPlayerMaxHpRef.current() * HEAVY_HP_RATIO),
      );
      if (routeSingle({ source: "fixed", amount })) return;
      onFixedHitRef.current?.(amount);
    },
    [blindMiss, routeSingle, getPlayerMaxHpRef, onFixedHitRef],
  );

  /** Golpe do jogador chegando: a guarda do contra-ataque responde aqui. */
  const reactToPlayerHit: OnBeforeNpcHit = useStableCallback(
    (getDamage, source) => {
      if (!npcAuthority) return { blocked: false };
      const { blocked, remainingDamage } = takePlayerHit({
        pressure: pressureRef.current,
        npcType,
        npcClass,
        npcMaxHp: npcMaxHpRef?.current ?? 1,
        isBasic: source === "basic",
        getDamage,
      });
      if (!blocked) return { blocked: false };
      if (remainingDamage === 0) {
        spawnDamageRef?.current?.(
          0,
          npcRef.current.x,
          npcRef.current.y,
          "blocked",
        );
      }
      return { blocked: true, remainingDamage };
    },
  );

  const handleExecutePlayer = useCallback(() => {
    if (!routeArea({ source: "execute" })) return;
    onExecutePlayerRef.current?.();
  }, [routeArea, onExecutePlayerRef]);

  const handleApplyDebuff = useCallback(
    (status: NewPlayerStatus) => {
      if (routeSingle({ source: "status", status })) return;
      onApplyDebuffRef.current?.(status);
    },
    [routeSingle, onApplyDebuffRef],
  );

  const { update: updateProximitySound } = useProximityLoopSound(
    npcTypeRef,
    playerXRef,
    playerYRef,
    playSound,
    stopSound,
  );

  // O projétil persegue o alvo escolhido pela IA, não necessariamente o
  // jogador local. `enabled` desliga a simulação no guest.
  const projectileTarget = activeTarget;
  const { strikeProjectiles } = useProjectile(
    projectiles,
    projectilesRef,
    setProjectiles,
    projectileTarget?.x ?? playerX,
    projectileTarget?.y ?? playerY,
    projectileTarget?.state ?? playerState,
    projectileTarget?.direction ?? playerDirection,
    npc.x,
    npc.y,
    (damageKind, status) => {
      if (npcTypeRef.current === "vandinhaFragment") {
        playSound("breakDish");
        logPlay("breakDish");
      }
      if (npcTypeRef.current === "maurao") {
        playSound("knifeCut");
        logPlay("knifeCut");
      }
      handleProjectileHit(damageKind);
      if (npcTypeRef.current === "rickToxico") {
        startRickToxicoSmoke(
          npcRef.current,
          projectileTarget?.x ?? playerXRef.current,
        );
        if (Math.random() < RICK_FLASK_POISON_CHANCE) {
          handleApplyDebuff("poison");
        }
      }
      if (status) handleApplyDebuff(status);
    },
    timeRef,
    handlePullPlayer,
    (x: number) => {
      const maugrelo = npcRef.current.ai?.maugrelo;
      if (!maugrelo) return;
      if (maugrelo.landedPapers.length >= 3) return;
      maugrelo.landedPapers.push({
        id: maugrelo.paperIdCounter++,
        x,
        y: 535,
        sprite: "paper",
        createdAt: Date.now(),
      });
      onProjectileMissRef.current?.(x);
    },
    () => {
      const maugrelo = npcRef.current.ai?.maugrelo;
      if (!maugrelo) return;
      if (maugrelo.stuckPapers.length >= 3) return;
      maugrelo.stuckPapers.push({
        id: maugrelo.paperIdCounter++,
        stuckAt: Date.now(),
      });
      playSound("paperPreExplode");
      logPlay("paperPreExplode");
    },
    projectileTarget?.character ?? playerCharacter,
    npcClass,
    handleBurstHit,
    playerProjectileRef,
    onProjectileDestroyed,
    spawnDamageRef,
    playerCooldownRef,
    playerHitDamageRef,
    npcAuthority,
    // O medidor de block lido é o do jogador local: contra o parceiro do co-op
    // o projétil segue o caminho normal.
    projectileTarget?.isLocal === false ? undefined : shieldReflectsRef,
    onReflectedHit,
  );

  const resetNpc = (stateOverride?: NPCBattleState["state"]) => {
    setNpc({
      x: BATTLE_SPAWN.npc.x,
      y: BATTLE_SPAWN.npc.y,
      state: stateOverride ?? "walk",
      direction: "left",
      hidden: false,
    });

    setProjectile(null);
    lastAttackRef.current = 0;
    pressureRef.current = createNpcPressure();
  };

  useEffect(() => {
    // O `execute` dos ataques tem efeitos colaterais (som, projéteis, hits) e
    // muta `state`/`ai` no próprio objeto do NPC. Rodar isso dentro do updater
    // faria o React reexecutar os efeitos duas vezes em StrictMode; o tick
    // inteiro roda aqui fora, contra o snapshot da ref, e o commit no fim
    // devolve o mesmo objeto quando nada animou — sem isso a batalha
    // re-renderiza a 50 Hz mesmo com o NPC parado.
    const commit = (
      base: NPCBattleState,
      next: NPCBattleState,
      force?: boolean,
    ) => {
      if (
        !force &&
        next.x === base.x &&
        next.y === base.y &&
        next.direction === base.direction &&
        next.state === base.state &&
        next.trait === base.trait &&
        next.hidden === base.hidden
      ) {
        return;
      }
      setNpc(next);
    };

    const interval = setGameInterval(() => {
      const n = npcRef.current;

      // ── Se não há autoridade (guest do co-op), NPC não toma decisões.
      // O guest apenas espelha o NPC do líder via snapshot.
      if (!npcAuthorityRef.current) {
        // Apenas atualiza posição baseada no snapshot do líder, sem IA.
        return;
      }

      // Passiva "O Abençoado": inimigos próximos recuam até ficarem a
      // HONORED_ONE_FLEE_DISTANCE de distância em x (roda mesmo com o AI
      // pausado/hitstop, já que a batalha está congelada).
      if (honoredFleeRef?.current) {
        const distanceX = Math.abs(n.x - playerXRef.current);
        if (distanceX < HONORED_ONE_FLEE_DISTANCE) {
          const step = Math.min(
            HONORED_ONE_FLEE_DISTANCE - distanceX,
            HONORED_ONE_FLEE_STEP,
          );
          const awayDir = n.x >= playerXRef.current ? 1 : -1;
          const nextX = clampX(n.x + awayDir * step);
          const collision = applyObstacleCollision(
            n.x,
            n.y,
            nextX,
            n.y,
            obstaclesRef.current,
          );
          commit(n, {
            ...n,
            x: clampX(collision.x),
            y: collision.y,
            direction: getNpcDirection(nextX, playerXRef.current),
            state: n.state === "block" ? "block" : "walk",
          });
        }
        return;
      }

      if (isPausedRef.current) return;
      const npcTime = getTime(timeRef.current, "npc", NPC_TIME_ID);
      if (npcTime.speed === 0) return;

      if (npcBlockedRef?.current) {
        commit(n, { ...n, state: "block" });
        return;
      }

      if (npcStaggerRef.current > Date.now()) {
        // Parry e atordoamento desarmam o golpe que ele preparava.
        cancelNpcMove(pressureRef.current);
        commit(n, {
          ...n,
          trait: n.trait === "untouchable" ? n.trait : undefined,
          direction: getNpcDirection(n.x, playerXRef.current),
        });
        return;
      }

      // Com medo o NPC só foge: não escolhe alvo nem ataca neste tick.
      if (getNpcMind(npcMindRef?.current, Date.now()) === "fear") {
        cancelNpcMove(pressureRef.current);
        const rootedNow = (rootedUntilRef?.current ?? 0) > Date.now();
        const fleeX = rootedNow
          ? n.x
          : clampToBarrier(
              n.x,
              getFearX(n.x, playerXRef.current, npcTime.speed),
              barrierRef?.current ?? null,
              Date.now(),
            );
        commit(n, {
          ...n,
          x: fleeX,
          direction: n.x >= playerXRef.current ? "right" : "left",
          state: "walk",
        });
        return;
      }

      // ── Escolha do alvo ─────────────────────────────────────────────────
      // Com dois jogadores, o NPC persegue o mais próximo (com histerese). O
      // estado escolhido alimenta o projétil e os wrappers de golpe; a ref é
      // lida de forma síncrona no mesmo tick.
      //
      // Preso pela fishingNet, o NPC ataca a rede (efeito local de quem
      // lançou): o golpe continua local para não ser roteado ao parceiro.
      const net = fishingNetRef?.current ?? null;
      const caught = (rootedUntilRef?.current ?? 0) > Date.now() && !!net;
      const candidates = getEffectiveTargets();
      const localTarget = candidates.find((target) => target.isLocal) ?? null;
      const selected = caught
        ? localTarget
        : candidates.length > 0
          ? pickNpcTarget(n.x, candidates, currentTargetRef.current?.id ?? null)
          : null;
      currentTargetRef.current = selected;
      setActiveTarget((previous) =>
        isSameTarget(previous, selected) ? previous : selected,
      );

      const attack = getNpcAttack(npcTypeRef.current);

      const targetX =
        caught && net ? net.x : (selected?.x ?? playerXRef.current);
      const targetY =
        caught && net ? net.y : (selected?.y ?? playerYRef.current);
      const targetState =
        caught && net
          ? playerStateRef.current
          : (selected?.state ?? playerStateRef.current);
      const targetDirection =
        caught && net
          ? playerDirectionRef.current
          : (selected?.direction ?? playerDirectionRef.current);

      const furious = isNpcFurious(
        npcTypeRef.current,
        npcClassRef.current,
        npcHpRef?.current ?? 0,
        npcMaxHpRef?.current ?? 1,
      );
      const furySpeed = getFurySpeed(furious);
      const pressureStep = stepNpcPressure({
        pressure: pressureRef.current,
        npcType: npcTypeRef.current,
        npcClass: npcClassRef.current,
        dtMs: AI_TICK_MS * npcTime.speed * furySpeed,
        isFree:
          (n.state === "idle" || n.state === "walk") &&
          !n.hidden &&
          n.trait !== "untouchable" &&
          npcVelYRef.current === 0 &&
          projectilesRef.current.length === 0 &&
          !(npcTypeRef.current === "trueVandinha" && npcPhaseRef.current === 1),
        distanceX: Math.abs(n.x - targetX),
        distanceY: Math.abs(n.y - targetY),
      });
      if (pressureStep.startedWindup) loggedPlaySound("chargeAttack");
      if (pressureStep.strike === "counter") {
        // O golpe normal dele pode ter acabado de sair: este não espera.
        handleMeleeHit(COUNTER_MULTIPLIER, "physical", true);
      } else if (pressureStep.strike === "heavy") {
        handleHeavyHit(targetState);
      }
      if (pressureStep.holding) {
        commit(n, {
          ...n,
          direction: getNpcDirection(n.x, targetX),
          state: "idle",
          trait: MOVE_TRAITS[pressureStep.holding],
        });
        return;
      }
      // Fúria: adiantar o relógio do ataque vale para todo NPC que o usa, sem
      // cada comportamento precisar saber da regra.
      const lead = AI_TICK_MS * (furySpeed - 1);
      lastAttackRef.current -= lead;
      furyLeadRef.current += lead;

      // Snapshot antes do `execute`: os ataques mutam `state`/`ai` no próprio
      // objeto, então a comparação do commit precisa dos valores originais.
      const animBase: NPCBattleState = { ...n };

      projectileSpawnedRef.current = false;
      attackSoundPlayedRef.current = false;

      const result = attack.execute({
        npc: n,
        playerX: targetX,
        playerY: targetY,
        playerState: targetState,
        playerDirection: targetDirection,
        playerCharacter: playerCharacterRef.current,
        targetX,
        targetY,
        npcPhase: npcPhaseRef.current,
        projectile: projectileRef.current,
        setProjectile,
        lastAttackRef,
        now: Date.now() + furyLeadRef.current,
        onProjectileHit: handleProjectileHit,
        onMeleeHit: handleMeleeHit,
        setForceIdle,
        onSummon: onSummonRef.current,
        onPullPlayer: handlePullPlayer,
        isAlfa: isAlfaRef.current,
        hasMinions: hasMinionsRef?.current,
        onSummonFromRight: (npcType) => onSummonFromRightRef.current?.(npcType),
        onDragPlayer: handleDragPlayer,
        summonTimerRef,
        playSound: loggedPlaySound,
        npcHp: npcHpRef?.current ?? 0,
        npcMaxHp: npcMaxHpRef?.current ?? 1,
        onGrabPlayer: handleGrabPlayer,
        onThrowStart: handleThrowStart,
        onThrowPlayer: handleThrowPlayer,
        onPushPlayer: handlePushPlayer,
        onRamPushPlayer: handleRamPushPlayer,
        isPlayerParrying: () =>
          isParryPress(lastBlockPressRef, lastAttackPressRef),
        onGroundPaperHit: handleGroundPaperHit,
        onPaperExplode: onPaperExplodeRef.current,
        onArmorBuff: onArmorBuffRef.current,
        onLaserHit: handleLaserHit,
        onStuckPaperExplode: handleStuckPaperExplode,
        onApplyDebuff: handleApplyDebuff,
        onSystemMessage: (text) => onSystemMessageRef.current?.(text),
        onFixedHit: handleFixedHit,
        onExecutePlayer: handleExecutePlayer,
      });

      const now = Date.now();
      if (
        projectileSpawnedRef.current &&
        !attackSoundPlayedRef.current &&
        now - lastRangedCueRef.current >= RANGED_ATTACK_CUE_COOLDOWN_MS
      ) {
        lastRangedCueRef.current = now;
        loggedPlaySound(RANGED_ATTACK_CUE_SOUND);
      }

      const rooted = (rootedUntilRef?.current ?? 0) > Date.now();
      // Regra de time: o `execute` de cada NPC devolve a posição final do
      // tick. Escalar o delta aqui (em vez de editar os 20 `chasePlayer`)
      // faz o slow-movement valer para todo comportamento — perseguir,
      // dash, investida — sem que cada um precise saber da regra.
      const confused = getNpcMind(npcMindRef?.current, now) === "confuse";
      const scaledX =
        n.x + (result.x - n.x) * npcTime.speed * (confused ? -1 : 1);
      const barrier = barrierRef?.current ?? null;
      const nextX = rooted ? n.x : clampToBarrier(n.x, scaledX, barrier, now);

      if (
        isBarrierActive(barrier, now) &&
        projectilesRef.current.some((p) => isInsideBarrier(p.x, barrier, now))
      ) {
        setProjectiles((prev) =>
          prev.filter((p) => !isInsideBarrier(p.x, barrier, now)),
        );
        onProjectileDestroyed();
      }
      const nextY = result.y ?? n.y;
      const direction = result.direction ?? getNpcDirection(nextX, targetX);
      const distanceX = Math.abs(n.x - targetX);

      updateProximitySound(n.x, n.y);

      const collision = applyObstacleCollision(
        n.x,
        n.y,
        nextX,
        nextY,
        obstaclesRef.current,
      );

      // Ataque que devolve outro `y` (salto, subterrâneo, voo) é dono do eixo
      // vertical neste tick; a física de plataforma só cuida de quem anda.
      const attackOwnsY = result.y !== undefined && result.y !== n.y;
      let finalY = collision.y;
      if (attackOwnsY || obstaclesRef.current.length === 0) {
        npcVelYRef.current = 0;
      } else {
        const vertical = stepNpcVertical({
          x: collision.x,
          y: collision.y,
          velY: npcVelYRef.current,
          blocked: nextX !== n.x && collision.x === n.x,
          targetX,
          targetY,
          canJump: !rooted,
          obstacles: obstaclesRef.current,
        });
        npcVelYRef.current = vertical.velY;
        finalY = vertical.y;
      }

      const next: NPCBattleState = {
        ...n,
        x: clampX(collision.x),
        y: finalY,
        direction,
        hidden: result.hidden ?? n.hidden,
        trait: result.trait ?? (furious ? "fury" : undefined),
        scale: result.scale,
        state: result.state ?? getNpcState(distanceX, forceIdleRef.current),
      };

      // `ai` é uma bolsa mutável em place (papéis do maugrelo, fases…):
      // sem re-render os arrays derivados ficariam defasados. NPCs com `ai`
      // seguem sempre commitando; os demais só re-renderizam quando o tick
      // mudou algo animado.
      commit(animBase, next, n.ai != null);
    }, AI_TICK_MS);

    return () => {
      clearGameInterval(interval);
      stopSound("jhowsimarVemCa");
      logStop("jhowsimarVemCa");
    };
  }, [timeRef, npcStaggerRef, rootedUntilRef, fishingNetRef, honoredFleeRef, barrierRef, npcMindRef, projectilesRef, onProjectileDestroyed, npcPhaseRef, npcBlockedRef, npcHpRef, npcMaxHpRef, playSound, loggedPlaySound, stopSound, updateProximitySound, forceIdleRef, isPausedRef, npcTypeRef, npcRef, obstaclesRef, onSummonRef, isAlfaRef, hasMinionsRef, onSummonFromRightRef, lastBlockPressRef, lastAttackPressRef, onPaperExplodeRef, onArmorBuffRef, playerXRef, playerYRef, playerStateRef, playerDirectionRef, playerCharacterRef, projectileRef, setProjectile, npcAuthorityRef, currentTargetRef, getEffectiveTargets, handleProjectileHit, handleMeleeHit, handlePullPlayer, handlePushPlayer, handleRamPushPlayer, handleGrabPlayer, handleThrowStart, handleThrowPlayer, handleDragPlayer, handleBurstHit, handleGroundPaperHit, handleStuckPaperExplode, handleLaserHit, handleApplyDebuff, onSystemMessageRef, handleFixedHit, handleHeavyHit, npcClassRef, handleExecutePlayer, setNpc, setActiveTarget, setProjectiles]);

  const updateNpc = (partial: Partial<NPCBattleState>) => {
    setNpc((n) => ({
      ...n,
      ...partial,
      x: partial.x != null ? clampX(partial.x) : n.x,
    }));
  };

  const groundPapers = [
    ...(npc.ai?.maugrelo?.groundPapers ?? []),
    ...(npc.ai?.maugrelo?.landedPapers ?? []),
  ];
  const stuckPapers = npc.ai?.maugrelo?.stuckPapers ?? [];
  const flyingPaper = npc.ai?.maugrelo?.flyingPaper ?? null;
  const laser = npc.ai?.maugrelo?.laser ?? null;

  return {
    ...npc,
    projectile: activeProjectile,
    projectiles,
    groundPapers,
    stuckPapers,
    flyingPaper,
    laser,
    resetNpc,
    updateNpc,
    setNpc,
    setProjectiles,
    strikeProjectiles,
    reactToPlayerHit,
  };
}
