import type { Props } from "./types";
import { useState, useRef, useCallback } from "react";
import { startRickToxicoSmoke } from "@/services/npc/attacks/rickToxico";
import { RICK_FLASK_POISON_CHANCE } from "@/data/npc/rickToxico";
import { useProjectile } from "@/hooks/battle/npc/useProjectile";
import { createNpcPressure } from "@/gameRules/battle/npc/npcPressure";
import type { NPCBattleState } from "@/utils/types/npc/npc";
import { useLatestRef } from "@/hooks/useLatestRef";
import { logPlay } from "@/utils/replay/audioEventLog";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";

import { ProjectileHpConstants } from "@/data/projectile";
import { useProximityLoopSound } from "@/hooks/battle/npc/useProximityLoopSound";

import { clampX } from "@/gameRules/movement/clampX";
import { type NpcTarget } from "@/gameRules/battle/npc/targeting";
import { hasPoseChange } from "@/gameRules/battle/motionOnly";
import { useEagerState } from "@/hooks/useEagerState";
import { useNpcLiveRefs } from "./useNpcLiveRefs";
import { useNpcHitRouting } from "./useNpcHitRouting";
import { useNpcAiTick } from "./useNpcAiTick";

export function useNpcAI(props: Props) {
  const {
    playerX,
    playerY,
    playerState,
    playerDirection,
    playerCharacter,
    npcClass,
    timeRef,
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
  } = props;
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
  const [activeTarget, setActiveTarget] = useEagerState<NpcTarget | null>(null);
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
  const live = useNpcLiveRefs({ props, forceIdle, attackSoundPlayedRef });
  const {
    playerXRef,
    playerYRef,
    pressureRef,
    npcTypeRef,
    playSound,
    stopSound,
    onProjectileMissRef,
    onProjectileDestroyed,
    lastAttackRef,
  } = live;

  const hits = useNpcHitRouting({
    props,
    live,
    currentTargetRef,
    onRemoteHitRef,
    getEffectiveTargets,
    npcRef,
  });
  const {
    handleProjectileHit,
    handleApplyDebuff,
    handlePullPlayer,
    handleBurstHit,
    reactToPlayerHit,
  } = hits;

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

  useNpcAiTick({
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
  });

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
