import type { NPCBattleState } from "@/utils/types/npc/npc";
import type { Props } from "./types";
import { useCallback } from "react";
import {
  HEAVY_HP_RATIO,
  takePlayerHit,
} from "@/gameRules/battle/npc/npcPressure";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import type { OnBeforeNpcHit } from "@/hooks/battle/npc/blocking/useBlocking";
import { useStableCallback } from "@/hooks/useStableCallback";
import { rollConfusedMiss } from "@/gameRules/battle/npcMind";
import { type NpcTarget } from "@/gameRules/battle/npc/targeting";
import type { NpcHitIntent } from "@/hooks/battle/coop/types";
import type { DamageKind } from "@/utils/types/battle/damageKind";
import type { NewPlayerStatus } from "@/gameRules/battle/status/statusEffects";
import { rollBlindMiss } from "@/gameRules/battle/laricell/npcControl";
import { useNpcLiveRefs } from "./useNpcLiveRefs";
import type { RefObject } from "react";

type Params = {
  props: Props;
  live: ReturnType<typeof useNpcLiveRefs>;
  currentTargetRef: RefObject<NpcTarget | null>;
  onRemoteHitRef: RefObject<((hit: NpcHitIntent) => void) | undefined>;
  getEffectiveTargets: () => NpcTarget[];
  npcRef: RefObject<NPCBattleState>;
};

/** Entrega cada golpe do NPC a quem ele acerta: o jogador local ou, no co-op, o parceiro. */
export function useNpcHitRouting({
  props,
  live,
  currentTargetRef,
  onRemoteHitRef,
  getEffectiveTargets,
  npcRef,
}: Params) {
  const {
    npcBlindRef,
    npcMindRef,
    spawnDamageRef,
    npcAuthority = true,
    npcType,
    npcClass,
    npcMaxHpRef,
  } = props;
  const {
    playerXRef,
    playerYRef,
    onMeleeHitRef,
    onProjectileHitRef,
    onPullPlayerRef,
    onPushPlayerRef,
    onRamPushPlayerRef,
    onGrabPlayerRef,
    onThrowStartRef,
    onLaunchPlayerRef,
    onThrowPlayerRef,
    onDragPlayerRef,
    onBurstHitRef,
    onGroundPaperHitRef,
    onStuckPaperExplodeRef,
    onLaserHitRef,
    onFixedHitRef,
    getPlayerMaxHpRef,
    pressureRef,
    onExecutePlayerRef,
    onApplyDebuffRef,
  } = live;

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
    [currentTargetRef, onRemoteHitRef],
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
    npcRef,
    npcMindRef,
    currentTargetRef,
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

  const handleLaunchPlayer = useCallback(
    (velY: number) => {
      if (routeSingle({ source: "launch", velY })) return;
      onLaunchPlayerRef.current?.(velY);
    },
    [routeSingle, onLaunchPlayerRef],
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

  return {
    handleProjectileHit,
    handleApplyDebuff,
    handlePullPlayer,
    handleBurstHit,
    handleMeleeHit,
    handleHeavyHit,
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
    handleFixedHit,
    handleExecutePlayer,
    reactToPlayerHit,
  };
}
