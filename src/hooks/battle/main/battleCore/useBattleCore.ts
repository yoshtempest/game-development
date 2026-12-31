import { getFormArmor } from "@/gameRules/battle/characters/ematron/forms";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useNpcMoveHints } from "@/hooks/tutorial/useNpcMoveHints";
import { useToast } from "@/contexts/ToastContext";
import { useBattleNavbar } from "@/contexts/Battle/BattleNavbarContext";
import { useBattleKillCounter } from "@/hooks/battle/death/useKillCounter";
import { useNpcTargeting } from "@/hooks/battle/npc/useNpcTargeting";
import { useBattleSystem } from "@/hooks/battle/main/battleSystem/useSystem";
import { useNpcAI } from "@/hooks/battle/npc/ai/useAi";
import { LaricellVampireConstants } from "@/data/characters/laricell/laricell";
import type { RaparigaCatId } from "@/data/characters/pets/petSkills";
import type { BattleBarrier, NpcBlind, NpcMind } from "@/utils/types/battle/npcControl";
import { useGrabThrow } from "@/hooks/battle/throw/useGrabThrow";
import { useBabidiShield } from "@/hooks/battle/player/characters/babidi/useShield";
import { NPC_COPYABLE_WEAPONS } from "@/data/characters/yvel/throwWeapon";
import { useYvelWeaponSwitch } from "@/hooks/battle/player/characters/yvel/useYvelWeaponSwitch";
import { useSamuelGrimoire } from "@/hooks/battle/player/characters/samurion/useGrimoire";
import {
  ABILITY_COOLDOWN_TICK_MS,
  useCooldownPauseTick,
} from "@/hooks/battle/utilities/useCooldowns";
import {
  BATTLE_LIMITS,
  BLOCK_ATTACK_PUSH_DISTANCE,
} from "@/gameRules/movement/constants";
import {
  NPC_BLOCK_HOLD_MS,
  NPC_BLOCK_MIN_PCT,
} from "@/hooks/battle/npc/blocking/useBlocking";
import { INTRO_MS } from "@/services/npc/attacks/hungryDog/state";
import { clampX } from "@/gameRules/movement/clampX";
import { getBehindPlayerX } from "@/gameRules/npc/movement";
import { rollEvilMortyEvasion } from "@/gameRules/npc/evilMortyEvasion";
import { EVIL_MORTY_TELEPORT_OFFSET } from "@/data/npc/evilMorty";
import { shieldReflectsProjectiles } from "@/gameRules/battle/characters/babidi/babidiShield";
import { atLeastMinDamage } from "@/gameRules/battle/damage/minDamage";
import { combatService } from "@/services/combat";
import { applyPlayerStatus } from "@/gameRules/battle/status/statusEffects";
import { RICK_PASSIVE_POISON_CHANCE } from "@/data/npc/rickToxico";
import { ProjectileHpConstants } from "@/data/projectile";
import { hasCompanionAlive } from "@/data/npc";
import type { DamageKind } from "@/utils/types/battle/damageKind";
import type { NpcTarget } from "@/gameRules/battle/npc/targeting";
import type { NewPlayerStatus } from "@/gameRules/battle/status/statusEffects";
import { VASTOLORD_KILL_EXTEND_MS } from "@/hooks/battle/player/characters/marshadow/vastolordForm/useVastolordForm";
import { npcPath } from "@/utils/paths";
import type { BattleCombatProps } from "./types";
import { clearGameInterval, setGameInterval, type GameIntervalId } from "@/utils/gameTicker";
import { useEagerState } from "@/hooks/useEagerState";

/**
 * Rosto do Sistema nas falas que interrompem a batalha. É o mesmo sprite que
 * as quests semanais usam para o Sistema, para o jogador reconhecer a voz.
 */
const SYSTEM_TOAST_ICON = npcPath("/system/default.webp");

/**
 * Núcleo da batalha (`useBattleCore`): a base sobre a qual o restante do
 * combate (efeitos visuais, habilidades, controles, API da cena) se monta.
 *
 * Ordem de inicialização preserva a do `useBattleCombat` original:
 *
 * ```
 * useBattleNavbar → useBattleKillCounter → useGrabThrow → useBattleSystem
 * → useNpcAI
 * ```
 *
 * A dependência circular da base é resolvida com refs: a IA é montada antes do
 * sistema de batalha existir, então os handlers de golpe (melee/ranged/burst/
 * throw/laser/…) chegam via refs que o próprio core preenche com o resultado do
 * `useBattleSystem`, e os handlers que precisam do `battle` em si são closures
 * sobre o binding, lidas de forma síncrona depois via `useLatestRef` dentro da
 * IA. Mantém a ordem atual de montagem sem reescrever o ciclo de vida.
 */
export function useBattleCore({
  setup,
  refs,
  npcType,
  isAlfa,
  training,
  obstacles,
  lootActiveRef,
  onPlayerDeathRef,
  onNpcDeathRef,
  battleManaRef,
  isPausedRef,
  isMenuOpenRef,
  isMenuOpen,
  honoredOneActiveRef,
  honoredFleeRef,
  surviveLethalHitRef,
  honoredSequence,
  honoredRegenActive,
  babidiPassiveActive = false,
  berserkerMultiplierRef,
  ematronFormsState,
  vastolordMultiplierRef,
  vastolordActive,
  transformationFrame,
  extendVastolordRef,
  cursedEnergyEnabled,
  onKokusenRef,
  onBlackFlashRef,
  onDivergentFistConsumedRef,
  triggerBlink,
  divergentFistActive,
  divergentFistRef,
  setDivergentFistActive,
  coop,
}: BattleCombatProps) {
  const {
    player,
    setPlayer,
    setMode,
    attack,
    startAbility,
    difficulty,
    playerClass,
    setPlayerState,
    lastBlockPressRef,
    parryTapsRef,
    battleTenacityRef,
    freezeActionsUntilRef,
    forcePunchRef,
    honoredFallRef,
    genkiDamaRiseStartRef,
    genkiDamaRiseStartYRef,
    ematronComboMultiplierRef,
    ematronComboActiveRef,
    ematronComboAirActiveRef,
    ematronComboStepIndexRef,
    basicComboActiveRef,
    basicComboStepIndexRef,
    setTimeScale,
    resetTimeScale,
    timeScaleRef,
    progress,
    playerLevel,
    getEquippedInfo,
    playSound,
    npcData,
    npcLevel,
    npcStats,
    npcStatMultiplier,
    npcPhaseRef,
    setNpcPhase,
    npcArmorBonus,
    setNpcArmorBonus,
    isPhaseTransitioning,
    setIsPhaseTransitioning,
    savedPlayerHPRef,
    summons,
    setSummons,
    clearSummons,
    summonNpcRef,
    updateNpcPosition,
    summonsBleedUntilRef,
    allies,
    setAllies,
    summonAlly,
    clearAllies,
    beginCoffinSequence,
    onSummonWrapperRef,
    petId,
    petSkillDef,
    petLevel,
    petStars,
    closeInventory,
    closeNavbar,
    giveSummonRewards,
    incrementBlockCounter,
    incrementDamageTaken,
    incrementDodgeCounter,
    incrementDamageDealt,
    inventoryItems,
    quests,
  } = setup;

  const { showToast } = useToast();

  const {
    weapon: yvelWeapon,
    switchWeapon,
    equipWeapon: equipYvelWeapon,
    dropWeapon: dropYvelWeapon,
  } = useYvelWeaponSwitch({
    character: player.character,
    timeRef: refs.timeRef,
    copyableWeapon: NPC_COPYABLE_WEAPONS[npcType as NpcType],
  });

  const {
    weapon: samuelWeapon,
    summoning: samuelSummoning,
    cycleWeapon: cycleSamuelWeapon,
  } = useSamuelGrimoire({
    character: player.character,
    timeRef: refs.timeRef,
  });

  const {
    isGrabbedRef,
    grabFlipped,
    grabFlippedRef,
    isThrown,
    setIsThrown,
    grabbedTimerRef,
    setIsGrabbed,
    onGrabPlayer,
    onThrowStart,
    onThrowPlayer,
    onLaunchPlayer,
    releasePlayer,
  } = useGrabThrow({
    setPlayer,
    npcThrowAttackRef: refs.npcThrowAttackRef,
    displacementLockedRef: honoredFleeRef,
  });

  const targeting = useNpcTargeting();

  const setModeRef = useLatestRef(setMode);
  const closeInventoryRef = useLatestRef(closeInventory);
  const closeNavbarRef = useLatestRef(closeNavbar);

  const { resetBattleNavbar } = useBattleNavbar();
  const resetBattleNavbarRef = useLatestRef(resetBattleNavbar);

  const saveDataRef = useLatestRef({
    items: inventoryItems,
    quests,
    character: player.character,
    playerClass,
  });

  const killCounter = useBattleKillCounter();
  if (!training) {
    killCounter.npcTypeRef.current = npcType;
    killCounter.npcDataRef.current = npcData;
  }

  const npcRootedUntilRef = useRef(0);

  // ── Controle de NPC da Laricell (issue #517) ─────────────────────────────
  // Moram no core porque a IA (montada aqui) lê a parede e a cegueira a cada
  // tick, e o vampirismo da Forma Vampira entra no `useBattleSystem`, também
  // montado aqui; quem escreve nelas é o `useLaricellAbilities`, no combat.
  const barrierRef = useRef<BattleBarrier | null>(null);
  const npcBlindRef = useRef<NpcBlind | null>(null);
  const npcMindRef = useRef<NpcMind | null>(null);
  const [laricellVampireActive, setLaricellVampireActive] = useState(false);
  const rootedSummonsUntilRef = useRef<Record<string, number>>({});

  const [fishingNet, setFishingNet] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const fishingNetRef = useRef<{
    x: number;
    y: number;
  } | null>(null);
  const fishingNetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fishingNetPushTimerRef = useRef<GameIntervalId | null>(
    null,
  );
  const [fishingNetRemaining, setFishingNetRemaining] = useEagerState(0);
  const fishingNetReadyAtRef = useRef(0);
  const machineGamaShieldRef = useRef(0);
  const machineGamaBreakRef = useRef<() => void>(() => {});
  const machineGamaHitRef = useRef<(hp: number) => void>(() => {});

  useEffect(() => {
    return () => {
      if (fishingNetTimerRef.current) {
        clearTimeout(fishingNetTimerRef.current);
        fishingNetTimerRef.current = null;
      }
      if (fishingNetPushTimerRef.current) {
        clearGameInterval(fishingNetPushTimerRef.current);
        fishingNetPushTimerRef.current = null;
      }
    };
  }, []);
  useEffect(() => {
    fishingNetRef.current = fishingNet;
  }, [fishingNet]);

  const fishingNetCooldownTick = useCooldownPauseTick({
    readyAtRef: fishingNetReadyAtRef,
    isPausedRef,
  });

  // Sem este countdown o restante ficava parado no valor inicial e a rede só
  // podia ser usada uma vez por batalha.
  useEffect(() => {
    const id = setGameInterval(() => {
      if (!fishingNetCooldownTick()) return;
      const left = (fishingNetReadyAtRef.current - Date.now()) / 1000;
      setFishingNetRemaining(Math.max(0, left));
    }, ABILITY_COOLDOWN_TICK_MS);
    return () => clearGameInterval(id);
  }, [fishingNetCooldownTick, setFishingNetRemaining]);

  /** +1 stack de VastolordLaser ao derrotar um inimigo com a forma ativa. */
  const addVastolordLaserChargeRef = useRef<() => void>(() => {});

  // ── Alfa intro (hungryDog): jogador travado enquanto o alfa invoca. ──────
  const alfaIntroFiredRef = useRef(false);

  // ── Special dig do alfa: o jogador é arrastado em x e y junto ao pulo. ──
  const ALFA_DRAG_MS = 500;
  const [isDragging, setIsDragging] = useEagerState(false);
  const dragEndAtRef = useRef(0);
  const dragHitDoneRef = useRef(false);
  const onDragPlayer = useCallback(() => {
    if (honoredFleeRef.current) return;
    dragEndAtRef.current = Date.now() + ALFA_DRAG_MS;
    dragHitDoneRef.current = false;
    setIsDragging(true);
  }, [honoredFleeRef, setIsDragging]);
  const dragBattleRef = useRef<ReturnType<typeof useBattleSystem> | null>(null);

  // Esfera do Natsuki em voo — consumida pelo useProjectile para colisões.
  const playerProjectileRef = useRef<PlayerSpecialProjectile | null>(null);

  // Vida de projéteis NPC destrutíveis (1/3 do dano que causariam), uma por
  // natureza de dano — usa ref porque o battle (fonte de totalArmor) só existe
  // depois do useNpcAI.
  // Escudo do babidi que devolve projétil (#314). A IA do NPC nasce antes do
  // sistema de batalha, então o medidor de block e o dano chegam por ref.
  const shieldReflectsRef = useRef(false);
  const reflectedHitRef = useRef<(kind?: DamageKind) => void>(() => {});

  const projectileHpRef = useRef<Record<DamageKind, number>>({
    physical: ProjectileHpConstants.DEFAULT_HP,
    magical: ProjectileHpConstants.DEFAULT_HP,
    true: ProjectileHpConstants.DEFAULT_HP,
  });

  // ── Alvos do co-op ───────────────────────────────────────────────────────
  // A IA escolhe um alvo por golpe (área é a exceção, roteada à parte). A lista
  // sempre tem o jogador local; o líder acrescenta o parceiro vindo da rede.
  // `localAliveRef` é preenchido logo depois do `useBattleSystem`, mas já
  // existe aqui para a IA descartar o aggro assim que o HP local zera.
  const localAliveRef = useRef(true);
  const coopRemoteTarget = coop?.remoteTarget ?? null;
  const coopLocalPlayerId = coop?.localPlayerId;

  const npcTargets = useMemo<NpcTarget[]>(() => {
    const list: NpcTarget[] = [
      {
        id: coopLocalPlayerId ?? "local",
        x: player.x,
        y: player.y,
        state: player.state,
        direction: player.battleDirection,
        character: player.character,
        isLocal: true,
        alive: true,
      },
    ];
    if (coopRemoteTarget) list.push(coopRemoteTarget);
    return list;
  }, [
    coopLocalPlayerId,
    coopRemoteTarget,
    player.x,
    player.y,
    player.state,
    player.battleDirection,
    player.character,
  ]);

  const hasMinionsRef = useLatestRef(
    summons.some((summon) => summon.hp > 0 && !summon.isDying),
  );

  const npc = useNpcAI({
    playerX: player.x,
    playerY: player.y,
    playerState: player.state,
    playerDirection: player.battleDirection,
    playerCharacter: player.character,
    npcClass: npcData.class,
    npcType,
    npcPhaseRef,
    targets: npcTargets,
    localAliveRef,
    npcAuthority: coop?.authoritative ?? true,
    onRemoteHit: coop?.sendNpcHit,
    onProjectileHit: (damageKind) =>
      refs.npcRangedAttackRef.current(damageKind),
    getPlayerMaxHp: () => battle.playerMaxHp,
    onMeleeHit: (multiplier, damageKind, bypassCooldown) => {
      if (npcType === "trueVandinha" && (npcPhaseRef.current ?? 1) === 1) {
        return;
      }
      refs.npcMeleeAttackRef.current(multiplier, damageKind, bypassCooldown);
    },
    isPaused:
      isPausedRef.current ||
      isPhaseTransitioning ||
      lootActiveRef.current ||
      babidiPassiveActive,
    onSummon: onSummonWrapperRef.current,
    onBurstHit: (pushDir: number) => refs.npcBurstAttackRef.current(pushDir),
    playerProjectileRef,
    projectileHpRef,
    shieldReflectsRef,
    onReflectedHit: (kind) => reflectedHitRef.current(kind),
    spawnDamageRef: refs.spawnDamageRef,
    playerCooldownRef: refs.playerCooldown,
    playerHitDamageRef: refs.playerHitDamageRef,
    isAlfa,
    hasMinionsRef,
    onSummonFromRight: (summonType: string) =>
      summonNpcRef.current(summonType, BATTLE_LIMITS.maxX + 600),
    onDragPlayer,
    onPullPlayer: (npcX: number) =>
      setPlayer((p) => {
        if (honoredFleeRef.current) return p;
        const direction = npcX > p.x ? 1 : -1;
        const pullToX = clampX(p.x + direction * 200);
        return {
          ...p,
          pullFromX: p.x,
          pullToX,
          pullStartTime: Date.now(),
        };
      }),
    onPushPlayer: (npcX: number) =>
      setPlayer((p) => {
        if (honoredFleeRef.current) return p;
        if (npcType === "trueVandinha") {
          const direction = npcX > p.x ? -1 : 1;
          const pushToX = clampX(p.x + direction * 100);
          window.setTimeout(() => {
            setPlayer((pp) =>
              pp.pullStartTime === 0
                ? { ...pp, state: pp.state === "blocked" ? "idle" : pp.state }
                : pp,
            );
          }, 500);
          return {
            ...p,
            state: "blocked",
            pullFromX: p.x,
            pullToX: pushToX,
            pullStartTime: Date.now(),
            pullDuration: 500,
          };
        }
        const direction = npcX > p.x ? -1 : 1;
        const pushToX = clampX(p.x + direction * 200);
        return {
          ...p,
          pullFromX: p.x,
          pullToX: pushToX,
          pullStartTime: Date.now(),
          pullDuration: 300,
        };
      }),
    onRamPushPlayer: (direction: "left" | "right", toX: number) =>
      setPlayer((p) => {
        if (p.mode !== "battle" || honoredFleeRef.current) return p;
        const x = clampX(toX);
        return { ...p, x, battleDirection: direction };
      }),
    lastBlockPressRef,
    parryTapsRef,
    onGroundPaperHit: () => battle.npcThrowHit(2),
    onPaperExplode: () => {},
    onArmorBuff: (x: number, y: number) => {
      playSound("shieldStack");
      setNpcArmorBonus((b) => b + 1);
      refs.spawnDamageRef.current?.(1, x, y, "armor");
    },
    onLaserHit: (npcX?: number) => {
      battle.npcFixedHit(1);
      // Empurrão contínuo e suave do laser (regra dos lasers): o jogador é
      // afastado do NPC gerador a cada tick de dano.
      if (npcX != null) {
        setPlayer((p) => {
          if (p.mode !== "battle" || honoredFleeRef.current) return p;
          const direction = npcX > p.x ? -1 : 1;
          const pushToX = clampX(p.x + direction * 5);
          return { ...p, x: pushToX };
        });
      }
    },
    onStuckPaperExplode: () => {
      battle.npcUnblockableHit(2);
      playSound("explosion", false, 0.3);
    },
    onApplyDebuff: (status: NewPlayerStatus) => {
      setPlayer((p) => applyPlayerStatus(p, status));
    },
    onSystemMessage: (text: string) => {
      showToast({ icon: SYSTEM_TOAST_ICON, text });
    },
    onFixedHit: (amount: number) => battle.npcFixedHit(amount),
    onExecutePlayer: () =>
      battle.damagePlayerHp(battle.playerMaxHp, { uncapped: true }),
    obstacles,
    timeRef: refs.timeRef,
    npcStaggerRef: refs.npcStaggerRef,
    rootedUntilRef: npcRootedUntilRef,
    fishingNetRef: fishingNetRef,
    barrierRef,
    npcBlindRef,
    npcMindRef,
    honoredFleeRef,
    npcHpRef: targeting.npcAiHpRef,
    npcMaxHpRef: targeting.npcAiMaxHpRef,
    npcBlockedRef: targeting.npcBlockedRef,
    onGrabPlayer,
    onThrowStart,
    onThrowPlayer,
    onLaunchPlayer,
    onSetNpcHp: (hp) => battle.setNpcHP(hp),
  });

  // Segue o NPC durante o arrasto (x e y) enquanto o alfa foge.
  const npcRef = useLatestRef(npc);

  // Intro do alfa hungryDog: o jogador fica travado (movimento + ações)
  // enquanto o alfa invoca. A IA do NPC continua rodando (é quem anima).
  const alfaIntroActive =
    isAlfa && npcType === "hungryDog" && npc.ai?.hungryDog?.phase === "intro";

  useEffect(() => {
    if (!alfaIntroActive || alfaIntroFiredRef.current) return;
    alfaIntroFiredRef.current = true;
    freezeActionsUntilRef.current = Date.now() + INTRO_MS + 150;
  }, [alfaIntroActive, freezeActionsUntilRef]);

  useEffect(() => {
    if (!isDragging) return;

    const interval = setGameInterval(() => {
      if (isMenuOpenRef.current) return;

      if (Date.now() >= dragEndAtRef.current) {
        setIsDragging(false);
        setPlayer((p) => ({ ...p, y: p.groundY, state: "idle" }));
        return;
      }

      if (!dragHitDoneRef.current) {
        dragHitDoneRef.current = true;
        dragBattleRef.current?.npcFixedHit(1);
      }

      if (honoredFleeRef.current) {
        setIsDragging(false);
        return;
      }

      const n = npcRef.current;
      const fromX = n.x - 8;
      const toX = clampX(fromX);
      setPlayer((p) => ({
        ...p,
        x: toX,
        y: n.y + 4,
        state: "fallen",
        battleDirection: n.x >= p.x ? "right" : "left",
      }));
    }, 16);

    return () => clearGameInterval(interval);
  }, [isDragging, isMenuOpenRef, setPlayer, npcRef, honoredFleeRef, setIsDragging]);

  const onCriticalPushRef = useLatestRef(() => {
    const dir = player.battleDirection === "right" ? 1 : -1;

    npc.updateNpc({
      x: clampX(npc.x + dir * BLOCK_ATTACK_PUSH_DISTANCE),
      pushCount: (npc.pushCount ?? 0) + 1,
    });

    setSummons((prev) =>
      prev
        .filter((s) => !s.isDying)
        .map((s) => ({
          ...s,
          x: clampX(s.x + dir * BLOCK_ATTACK_PUSH_DISTANCE),
          pushCount: (s.pushCount ?? 0) + 1,
        })),
    );
  });

  /**
   * Defesa do jogador contra cada golpe que passa pelo `runHitPrelude`.
   *
   * Rick Tóxico: a passiva do frasco reage ao ataque básico e é resolvida aqui
   * porque este é o único gancho comum a todo golpe antes do dano no NPC.
   * Evil Morty: rola teleporte (vira "miss" e ele reaparece atrás do jogador)
   * e, se falhar, o escudo (anula tudo). Os dois resolvem sem dano, então o
   * resultado é `blocked` com `remainingDamage: 0` — o prelúdio rearma o
   * cooldown do golpe como em qualquer bloqueio.
   *
   * Piupiu: bloqueio por gauge, só de perto.
   * Os demais: a guarda do contra-ataque (`npcPressure`).
   */
  targeting.onBeforeNpcHitRef.current = (getDamage, source) => {
    if (
      npcType === "rickToxico" &&
      source === "basic" &&
      Math.random() < RICK_PASSIVE_POISON_CHANCE
    ) {
      setPlayer((p) => applyPlayerStatus(p, "poison"));
    }

    if (npcType === "evilMorty") {
      const evasion = rollEvilMortyEvasion(npcPhaseRef.current);
      if (evasion === "teleport") {
        refs.spawnDamageRef.current?.(0, npc.x, npc.y, "miss");
        npc.updateNpc({
          x: getBehindPlayerX(
            player.x,
            player.battleDirection,
            EVIL_MORTY_TELEPORT_OFFSET,
          ),
        });
        return { blocked: true, remainingDamage: 0 };
      }
      if (evasion === "shield") {
        npc.updateNpc({ state: "block" });
        refs.spawnDamageRef.current?.(0, npc.x, npc.y, "blocked");
        return { blocked: true, remainingDamage: 0 };
      }
      return { blocked: false };
    }

    if (npcType !== "piupiu") return npc.reactToPlayerHit(getDamage, source);
    const distanceX = Math.abs(npc.x - player.x);
    const distanceY = Math.abs(npc.y - player.y);
    if (distanceX > 50 || distanceY > 150) return { blocked: false };

    const gauge = battle.npcBlockGauge;
    const limit = battle.npcBlockLimit;
    if (limit <= 0 || gauge < limit * NPC_BLOCK_MIN_PCT) {
      return { blocked: false };
    }

    const dmg = getDamage();

    if (dmg <= gauge) {
      battle.setNpcBlockGauge((g) => Math.max(0, g - dmg));
      targeting.npcBlockedRef.current = true;
      npc.updateNpc({ state: "block" });
      refs.spawnDamageRef.current?.(0, npc.x, npc.y, "blocked");
      clearTimeout(targeting.npcBlockTimerRef.current);
      targeting.npcBlockTimerRef.current = setTimeout(() => {
        targeting.npcBlockedRef.current = false;
      }, NPC_BLOCK_HOLD_MS);
      return { blocked: true, remainingDamage: 0 };
    }

    const remaining = dmg - gauge;
    battle.setNpcBlockGauge(0);
    targeting.npcBlockedRef.current = false;
    npc.updateNpc({ state: "hit" });
    refs.spawnDamageRef.current?.(remaining, npc.x, npc.y, "npc");
    return { blocked: true, remainingDamage: remaining };
  };

  const babidiShield = useBabidiShield(player.character);

  const executePetSkillRef = useRef<
    (raparigaCatId?: RaparigaCatId) => void
  >(() => {});

  // Preenchido pelo useSrGuaxinimOraPunch com o multiplicador atual (escala ORA).
  const srGuaxinimOraMultiplierRef = useRef<() => number>(() => 1);

  // O gatilho de O Abençoado vive no funil de dano (useSystem/useExternal), que
  // só conhece o `surviveLethalHitRef`. Envolvemos ele para, no mesmo instante
  // em que a passiva salva o player, descartar qualquer habilidade que esteja
  // sendo PREPARADA (intro pendente) — a coreografia não pode ser sobrescrita
  // por um cast que terminaria depois dela. O `cancelSpecialIntro` real é
  // preenchido mais abaixo, junto do `useSpecialIntro`. Pelo mesmo motivo, se
  // quem salvou foi O Abençoado (`honoredFleeRef` ligado no gatilho), o
  // agarrão/arremesso/arrasto em curso é solto: todos eles reescrevem o estado
  // do player para `fallen` e cancelariam a coreografia. Enquanto a sequência
  // dura, os handlers de puxão/empurrão/investida/laser/arrasto do NPC também
  // ignoram o player (mesmo `honoredFleeRef`).
  const cancelSpecialIntroRef = useRef<() => void>(() => {});

  // A passiva de sobrevivência (O Abençoado ou clones do Babidi) deixa o
  // jogador em 1 de vida durante a própria coreografia. Sem esta janela, o
  // próximo pacote do mesmo combo PvP — ou um tick de DoT/arena — zerava a vida
  // e a luta terminava no meio da passiva. O funil de dano liga o ref no
  // instante em que salva; ele só cai quando as flags de coreografia desligam.
  const lethalProtectionRef = useRef(false);
  useEffect(() => {
    if (!honoredSequence && !babidiPassiveActive) {
      lethalProtectionRef.current = false;
    }
  }, [honoredSequence, babidiPassiveActive]);

  const honoredLethalRef = useLatestRef(() => {
    const survived = surviveLethalHitRef.current?.() ?? false;
    if (survived) cancelSpecialIntroRef.current();
    if (survived && honoredFleeRef.current) {
      releasePlayer();
      setIsDragging(false);
    }
    return survived;
  });

  useNpcMoveHints(npc.trait, SYSTEM_TOAST_ICON);

  const battle = useBattleSystem({
    playerX: player.x,
    playerY: player.y,
    npcX: npc.x,
    npcY: npc.y,
    npcTrait: npc.heldTrait ?? npc.trait,
    isAlfa,
    playerState: player.state,
    npcLevel,
    npcClass: npcData.class,
    npcType,
    difficulty,
    onPlayerDeath: () => onPlayerDeathRef.current(),
    onNpcDeath: () => {
      if (vastolordActive) {
        extendVastolordRef.current(VASTOLORD_KILL_EXTEND_MS);
        addVastolordLaserChargeRef.current();
      }
      onNpcDeathRef.current();
    },
    holdNpcDeath: hasCompanionAlive(npcType, summons),
    timeRef: refs.timeRef,
    npcStaggerRef: refs.npcStaggerRef,
    playerCooldown: refs.playerCooldown,
    playerHitDamageRef: refs.playerHitDamageRef,
    registerHitRef: refs.registerHitRef,
    setPlayer,
    lastBlockPressRef,
    parryTapsRef,
    npcPhaseRef,
    machineGamaShieldRef,
    onMachineGamaHit: (hp) => machineGamaHitRef.current(hp),
    onMachineGamaBreak: () => machineGamaBreakRef.current(),
    onBeforeNpcHitRef: targeting.onBeforeNpcHitRef,
    // Os callbacks de estatística moram no bag compartilhado: as refs
    // precisam existir no primeiro render, mas quem as preenche é o
    // `useBattleCombatActions` (que sabe das stats), montado depois do core.
    onBlockRef: refs.onBlockRef,
    onDamageTakenRef: refs.onDamageTakenRef,
    onDodgeRef: refs.onDodgeRef,
    onDamageDealtRef: refs.onDamageDealtRef,
    onAttackRef: refs.onAttackRef,
    onSpecialRef: refs.onSpecialRef,
    onKokusenRef,
    onBlackFlashRef,
    onCriticalPushRef,
    srGuaxinimOraMultiplierRef,
    vastolordMultiplierRef,
    vastolordActive,
    bonusUniversalVampirism: laricellVampireActive
      ? LaricellVampireConstants.UNIVERSAL_VAMPIRISM
      : 0,
    divergentFistRef,
    onDivergentFistConsumedRef,
    petId,
    onPetSkillRef: executePetSkillRef,
    isMenuRef: isMenuOpenRef,
    isPausedRef,
    // Luta amistosa: o HP salvo pertence à build normal (nível/outro maxHp),
    // então começar com ele deixaria um lado em desvantagem antes do round.
    savedPlayerHP:
      coop?.pvpFriendly || props.forcedPlayerLevel != null
        ? null
        : savedPlayerHPRef.current,
    npcStatMultiplier,
    npcArmorBonus,
    npcOverride: coop?.pvp ? coop.pvpOpponent : null,
    isPvp: coop?.pvp ?? false,
    pvpFriendly: coop?.pvpFriendly ?? false,
    forcedPlayerLevel: props.forcedPlayerLevel,
    weapon: yvelWeapon,
    samuelWeapon,
    berserkerMultiplierRef,
    formArmorMultiplier: getFormArmor(ematronFormsState.forms),
    surviveLethalHitRef: honoredLethalRef,
    lethalProtectionRef,
  });

  // O alvo local só existe enquanto o jogador está de pé. A IA lê esse ref a
  // cada tick para não continuar perseguindo um corpo caído no co-op.
  localAliveRef.current = battle.playerHP > 0;

  shieldReflectsRef.current = shieldReflectsProjectiles(
    player.character,
    battle.blockGauge,
  );
  // O projétil volta com a força do próprio NPC, reduzida pela armadura dele.
  reflectedHitRef.current = (kind = "physical") => {
    const damage = atLeastMinDamage(
      combatService.applyArmor(battle.npcDamage, kind, battle.npcArmor),
    );
    battle.setNpcHP((hp) => Math.max(0, hp - damage));
    refs.spawnDamageRef.current?.(damage, npc.x, npc.y, "reflect");
  };

  return {
    battle,
    npc,
    targeting,
    alfaIntroActive,
    machineGamaBreakRef,
    machineGamaHitRef,
    lastBlockPressRef,
    isGrabbedRef,
    grabFlipped,
    grabFlippedRef,
    isThrown,
    setIsThrown,
    grabbedTimerRef,
    setIsGrabbed,
    onGrabPlayer,
    onThrowStart,
    onThrowPlayer,
    killCounter,
    resetBattleNavbarRef,
    saveDataRef,
    npcRootedUntilRef,
    barrierRef,
    npcBlindRef,
    npcMindRef,
    laricellVampireActive,
    setLaricellVampireActive,
    rootedSummonsUntilRef,
    refs,
    setModeRef,
    closeInventoryRef,
    closeNavbarRef,
    localAliveRef,
    npcTargets,
    player,
    setPlayer,
    playSound,
    attack,
    startAbility,
    difficulty,
    playerClass,
    setPlayerState,
    progress,
    playerLevel,
    getEquippedInfo,
    npcData,
    npcLevel,
    npcStats,
    npcStatMultiplier,
    npcPhaseRef,
    setNpcPhase,
    npcArmorBonus,
    setNpcArmorBonus,
    isPhaseTransitioning,
    setIsPhaseTransitioning,
    savedPlayerHPRef,
    summons,
    setSummons,
    clearSummons,
    summonNpcRef,
    updateNpcPosition,
    summonsBleedUntilRef,
    allies,
    setAllies,
    summonAlly,
    clearAllies,
    beginCoffinSequence,
    onSummonWrapperRef,
    petId,
    petSkillDef,
    petLevel,
    petStars,
    closeInventory,
    closeNavbar,
    giveSummonRewards,
    incrementBlockCounter,
    incrementDamageTaken,
    incrementDodgeCounter,
    incrementDamageDealt,
    inventoryItems,
    quests,
    setFishingNet,
    setFishingNetRemaining,
    battleTenacityRef,
    freezeActionsUntilRef,
    forcePunchRef,
    honoredFallRef,
    genkiDamaRiseStartRef,
    genkiDamaRiseStartYRef,
    ematronComboMultiplierRef,
    ematronComboActiveRef,
    ematronComboAirActiveRef,
    ematronComboStepIndexRef,
    basicComboActiveRef,
    basicComboStepIndexRef,
    setTimeScale,
    resetTimeScale,
    timeScaleRef,
    battleManaRef: battleManaRef,
    isPausedRef,
    isMenuOpenRef,
    isMenuOpen,
    lootActiveRef,
    onPlayerDeathRef,
    onNpcDeathRef,
    honoredOneActiveRef,
    honoredFleeRef,
    surviveLethalHitRef,
    honoredSequence,
    honoredRegenActive,
    berserkerMultiplierRef,
    vastolordMultiplierRef,
    vastolordActive,
    transformationFrame,
    extendVastolordRef,
    cursedEnergyEnabled: cursedEnergyEnabled,
    onKokusenRef,
    onBlackFlashRef,
    onDivergentFistConsumedRef,
    triggerBlink: triggerBlink,
    divergentFistActive,
    divergentFistRef,
    setDivergentFistActive,
    coop,
    yvelWeapon,
    switchWeapon,
    samuelWeapon,
    samuelSummoning,
    cycleSamuelWeapon,
    equipYvelWeapon,
    dropYvelWeapon,
    babidiShield,
    onBlockRef: refs.onBlockRef,
    onDamageTakenRef: refs.onDamageTakenRef,
    onDodgeRef: refs.onDodgeRef,
    onDamageDealtRef: refs.onDamageDealtRef,
    onAttackRef: refs.onAttackRef,
    onSpecialRef: refs.onSpecialRef,
    machineGamaShieldRef,
    executePetSkillRef,
    srGuaxinimOraMultiplierRef,
    cancelSpecialIntroRef,
    honoredLethalRef,
    onCriticalPushRef,
    fishingNet,
    fishingNetRef,
    fishingNetTimerRef,
    fishingNetPushTimerRef,
    fishingNetRemaining,
    fishingNetReadyAtRef,
    addVastolordLaserChargeRef,
    alfaIntroFiredRef,
    isDragging,
    setIsDragging,
    dragEndAtRef,
    dragHitDoneRef,
    onDragPlayer,
    dragBattleRef,
    playerProjectileRef,
    projectileHpRef,
  };
}
