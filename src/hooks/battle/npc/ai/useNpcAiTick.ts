import type { NpcMove } from "@/gameRules/battle/npc/npcPressure";
import type { NpcTrait } from "@/utils/types/npc/npc";
import type { Dispatch, SetStateAction } from "react";
import type { Props } from "./types";
import { useEffect } from "react";
import { getNpcAttack } from "@/services/npc";
import { readParry } from "@/hooks/battle/npc/readParry";
import {
  getNpcDirection,
  getNpcState,
  applyObstacleCollision,
} from "@/gameRules/battle/npc/npcPosition";
import {
  cancelNpcMove,
  COUNTER_MULTIPLIER,
  getFurySpeed,
  isNpcFurious,
  stepNpcPressure,
} from "@/gameRules/battle/npc/npcPressure";
import {
  cancelMeleeWindup,
  stepMeleeWindup,
} from "@/gameRules/npc/meleeWindup";
import { stepNpcVertical } from "@/gameRules/battle/npc/npcPlatform";
import type { NPCBattleState } from "@/utils/types/npc/npc";
import { getFearX, getNpcMind } from "@/gameRules/battle/npcMind";
import { logStop } from "@/utils/replay/audioEventLog";
import {
  HONORED_ONE_FLEE_DISTANCE,
  HONORED_ONE_FLEE_STEP,
} from "@/gameRules/battle/cursedEnergy";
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
import {
  clampToBarrier,
  isBarrierActive,
  isInsideBarrier,
} from "@/gameRules/battle/laricell/npcControl";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import { useNpcLiveRefs } from "./useNpcLiveRefs";
import { useNpcHitRouting } from "./useNpcHitRouting";
import type { RefObject } from "react";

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

type Params = {
  props: Props;
  live: ReturnType<typeof useNpcLiveRefs>;
  hits: ReturnType<typeof useNpcHitRouting>;
  setNpc: Dispatch<SetStateAction<NPCBattleState>>;
  npcRef: RefObject<NPCBattleState>;
  npcAuthorityRef: RefObject<boolean>;
  getEffectiveTargets: () => NpcTarget[];
  currentTargetRef: RefObject<NpcTarget | null>;
  setActiveTarget: Dispatch<SetStateAction<NpcTarget | null>>;
  projectilesRef: RefObject<Projectile[]>;
  projectileSpawnedRef: RefObject<boolean>;
  attackSoundPlayedRef: RefObject<boolean>;
  projectileRef: RefObject<Projectile | null>;
  setProjectile: (p: Projectile | null) => void;
  setForceIdle: Dispatch<SetStateAction<boolean>>;
  lastRangedCueRef: RefObject<number>;
  setProjectiles: Dispatch<SetStateAction<Projectile[]>>;
  updateProximitySound: ReturnType<typeof useProximityLoopSound>["update"];
};

/** Passo da IA a cada 20 ms: escolhe o alvo, aplica a pressão, executa o ataque e move o NPC. */
export function useNpcAiTick({
  props,
  live,
  hits,
  setNpc,
  npcRef,
  npcAuthorityRef,
  getEffectiveTargets,
  currentTargetRef,
  setActiveTarget,
  projectilesRef,
  projectileSpawnedRef,
  attackSoundPlayedRef,
  projectileRef,
  setProjectile,
  setForceIdle,
  lastRangedCueRef,
  setProjectiles,
  updateProximitySound,
}: Params) {
  const {
    honoredFleeRef,
    timeRef,
    npcBlockedRef,
    npcStaggerRef,
    npcMindRef,
    rootedUntilRef,
    barrierRef,
    fishingNetRef,
    npcHpRef,
    npcMaxHpRef,
    npcPhaseRef,
    hasMinionsRef,
    parryTapsRef,
  } = props;
  const {
    playerXRef,
    obstaclesRef,
    isPausedRef,
    pressureRef,
    meleeWindupRef,
    npcTypeRef,
    playerYRef,
    playerStateRef,
    playerDirectionRef,
    npcClassRef,
    npcVelYRef,
    loggedPlaySound,
    lastAttackRef,
    furyLeadRef,
    playerCharacterRef,
    onSummonRef,
    isAlfaRef,
    onSummonFromRightRef,
    summonTimerRef,
    onPaperExplodeRef,
    onArmorBuffRef,
    onSystemMessageRef,
    onSetNpcHpRef,
    onProjectileDestroyed,
    forceIdleRef,
    stopSound,
    playSound,
  } = live;
  const {
    handleMeleeHit,
    handleHeavyHit,
    handleProjectileHit,
    handlePullPlayer,
    handleDragPlayer,
    handleGrabPlayer,
    handleThrowStart,
    handleLaunchPlayer,
    handleThrowPlayer,
    handlePushPlayer,
    handleRamPushPlayer,
    handleGroundPaperHit,
    handleLaserHit,
    handleStuckPaperExplode,
    handleApplyDebuff,
    handleFixedHit,
    handleExecutePlayer,
    handleBurstHit,
  } = hits;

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
        cancelMeleeWindup(meleeWindupRef.current);
        commit(n, {
          ...n,
          trait: n.trait === "untouchable" ? n.trait : undefined,
          heldTrait: undefined,
          direction: getNpcDirection(n.x, playerXRef.current),
        });
        return;
      }

      // Com medo o NPC só foge: não escolhe alvo nem ataca neste tick.
      if (getNpcMind(npcMindRef?.current, Date.now()) === "fear") {
        cancelNpcMove(pressureRef.current);
        cancelMeleeWindup(meleeWindupRef.current);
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

      // Intocável, a barra não diz o quanto ele apanhou (na fusão das irmãs é
      // o relógio): pouca vida ali não é motivo de fúria.
      const furious =
        n.trait !== "untouchable" &&
        isNpcFurious(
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
        cancelMeleeWindup(meleeWindupRef.current);
        commit(n, {
          ...n,
          direction: getNpcDirection(n.x, targetX),
          state: pressureStep.strike ? "meleeAttack" : "idle",
          trait: MOVE_TRAITS[pressureStep.holding],
        });
        return;
      }
      if (
        stepMeleeWindup(
          meleeWindupRef.current,
          AI_TICK_MS * npcTime.speed * furySpeed,
        )
      ) {
        commit(n, {
          ...n,
          direction: getNpcDirection(n.x, targetX),
          state: "idle",
          trait: meleeWindupRef.current.isUnparryable
            ? "unparryable"
            : "strike",
          heldTrait: n.heldTrait ?? n.trait,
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
        meleeWindup: meleeWindupRef.current,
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
        onLaunchPlayer: handleLaunchPlayer,
        onSetNpcHp: (hp) => onSetNpcHpRef.current?.(hp),
        onThrowPlayer: handleThrowPlayer,
        onPushPlayer: handlePushPlayer,
        onRamPushPlayer: handleRamPushPlayer,
        isPlayerParrying: () =>
          readParry({
            taps: parryTapsRef?.current,
            playerX: playerXRef.current,
            attackerX: n.x,
          }) !== null,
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

      // O ataque escolheu outro golpe no tick em que este sairia: não sobra
      // para depois. No ar ele também não prepara, senão pararia no meio do pulo.
      meleeWindupRef.current.isReady = false;
      if (npcVelYRef.current !== 0) cancelMeleeWindup(meleeWindupRef.current);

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
      // Pedra que o próprio NPC pôs no campo vale para ele também.
      const solids = n.ai?.arena?.solids ?? [];
      const obstacles =
        solids.length > 0
          ? [...obstaclesRef.current, ...solids]
          : obstaclesRef.current;
      const nextY = result.y ?? n.y;
      const direction = result.direction ?? getNpcDirection(nextX, targetX);
      const distanceX = Math.abs(n.x - targetX);

      updateProximitySound(n.x, n.y);

      const collision = applyObstacleCollision(
        n.x,
        n.y,
        nextX,
        nextY,
        obstacles,
      );

      // Ataque que devolve outro `y` (salto, subterrâneo, voo) é dono do eixo
      // vertical neste tick; a física de plataforma só cuida de quem anda.
      const attackOwnsY = result.y !== undefined && result.y !== n.y;
      let finalY = collision.y;
      if (attackOwnsY || obstacles.length === 0) {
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
          obstacles,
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
        heldTrait: undefined,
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
  }, [
    timeRef,
    npcStaggerRef,
    rootedUntilRef,
    fishingNetRef,
    honoredFleeRef,
    barrierRef,
    npcMindRef,
    projectilesRef,
    onProjectileDestroyed,
    npcPhaseRef,
    npcBlockedRef,
    npcHpRef,
    npcMaxHpRef,
    playSound,
    loggedPlaySound,
    stopSound,
    updateProximitySound,
    forceIdleRef,
    isPausedRef,
    npcTypeRef,
    npcRef,
    obstaclesRef,
    onSummonRef,
    isAlfaRef,
    hasMinionsRef,
    onSummonFromRightRef,
    parryTapsRef,
    onPaperExplodeRef,
    onArmorBuffRef,
    playerXRef,
    playerYRef,
    playerStateRef,
    playerDirectionRef,
    playerCharacterRef,
    projectileRef,
    setProjectile,
    npcAuthorityRef,
    currentTargetRef,
    getEffectiveTargets,
    handleProjectileHit,
    handleMeleeHit,
    handlePullPlayer,
    handlePushPlayer,
    handleRamPushPlayer,
    handleGrabPlayer,
    handleThrowStart,
    handleLaunchPlayer,
    handleThrowPlayer,
    handleDragPlayer,
    handleBurstHit,
    handleGroundPaperHit,
    handleStuckPaperExplode,
    handleLaserHit,
    handleApplyDebuff,
    onSystemMessageRef,
    onSetNpcHpRef,
    handleFixedHit,
    handleHeavyHit,
    npcClassRef,
    handleExecutePlayer,
    setNpc,
    setActiveTarget,
    setProjectiles,
    meleeWindupRef,
    pressureRef,
    npcVelYRef,
    lastAttackRef,
    furyLeadRef,
    projectileSpawnedRef,
    attackSoundPlayedRef,
    setForceIdle,
    summonTimerRef,
    lastRangedCueRef,
  ]);

  return {};
}
