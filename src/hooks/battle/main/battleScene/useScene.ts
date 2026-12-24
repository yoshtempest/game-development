import { useBattleAttempt } from "@/contexts/Battle/BattleAttemptContext";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useNavigate, useLocation } from "react-router";
import { useBattleMana } from "@/contexts/Battle/BattleManaContext";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import {
  pauseAttackSounds,
  resumeAttackSounds,
} from "@/utils/audio/playAttackSound";
import { logPlay } from "@/utils/replay/audioEventLog";
import { useBattleLoot } from "@/hooks/battle/loot/battleLoot/useBattleLoot";
import { useLootNotifications } from "@/hooks/battle/loot/useLootNotifications";
import { useBattleRefs } from "@/hooks/battle/utilities/useRefs";
import { useBattleOutro } from "@/hooks/battle/modals/useOutro";
import { useBattleEmoteRegistration } from "@/hooks/battle/player/emote/useBattleEmoteRegistration";
import { useBattleStageSetup } from "@/hooks/battle/useBattleStageSetup";
import { useBattleCombat } from "@/hooks/battle/main/battleCombat/useBattleCombat";
import { useBattlePresentation } from "@/hooks/battle/utilities/battlePresentation/useBattlePresentation";
import { useMenuPause } from "@/hooks/battle/utilities/useMenuPause";
import { useBattlePauseShift } from "@/hooks/battle/utilities/useBattlePauseShift";
import { VASTOLORD_TRANSFORM_MS } from "@/hooks/battle/player/characters/marshadow/vastolordForm/useVastolordForm";
import { useBattleRecording } from "@/hooks/battle/recording/battleRecording/useBattleRecording";
import type { ReplayProjectileSources } from "@/hooks/battle/recording/buildReplayProjectiles";
import { useRewind } from "@/hooks/battle/rewind/useRewind";
import { useBattleSnapshots } from "@/hooks/battle/time/battleSnapshots/useBattleSnapshots";
import type { NPCBattleState } from "@/utils/types/npc/npc";
import { useHonoredOne } from "@/hooks/battle/player/characters/natsuki/honoredOne/useHonoredOne";
import { useBabidiPassive } from "@/hooks/battle/player/characters/babidi/passive/usePassive";
import { useDefeatFlow } from "@/hooks/battle/defeat/useDefeatFlow";
import {
  useCameraSequence,
  CAMERA_FOCUS_MS,
  type CameraFocus,
} from "@/hooks/battle/effects/cameraSequence/useCameraSequence";
import { buildBattleSceneApi } from "@/hooks/battle/utilities/buildBattleSceneApi";
import { useEmote } from "@/hooks/battle/player/emote/useEmote";
import { getCharacterPassive } from "@/data/characters/passives";
import { getSkillBonus, type SkillBonus } from "@/gameRules/battle/skillBonus";
import { aggregateRewards } from "@/gameRules/battle/loot/buildLootBags";
import { canHaveBattleOutro } from "@/gameRules/battle/outro";
import { CHARACTERS } from "@/data/characters/list";
import type { CharacterId } from "@/data/characters/list";
import { getAbilityCameraFocus } from "@/data/characters/abilities";
import { getLaserCameraFocus } from "@/hooks/battle/camera/laserCameraFocus";
import { saveGame } from "@/services/save/saveService";
import { loadBestTime, saveBestTime } from "@/utils/bestTime";
import { recordWin } from "@/utils/rewards";
import { computeElapsedBattleTime } from "@/hooks/battle/time/computeElapsedBattleTime";
import { INVOCATION_MS } from "@/services/npc/attacks/hungryKing/state";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import type { LootBagContents } from "@/utils/types/battle/loot";
import type { BattleSceneProps } from "./types";

export function useBattleScene({
  npcType,
  redirectTo,
  audioSrc,
  onVictory,
  map,
  background,
  training,
  isAlfa = false,
  npcLevel: npcLevelProp,
  playerCount,
  PLAYER_SIZE,
  dialogueOpen = false,
  coop,
  pvpFriendly = false,
}: BattleSceneProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const setup = useBattleStageSetup({
    npcType,
    npcLevelProp,
    isAlfa,
    playerCount,
    pvpFriendly,
    fixedNpcLevel: training || coop?.pvp,
  });

  const {
    player,
    setPlayer,
    setMode,
    resetBattleState,
    difficulty,
    forcePunchRef,
    resetTimeScale,
    honoredRiseStartRef,
    honoredRiseStartYRef,
    honoredFallRef,
    freezeActionsUntilRef,
    progress,
    reduceHunger,
    addCoins,
    setBattleHP,
    setBattleMana,
    playerLevel,
    showHighlightEnabled,
    handleDefeat,
    addBattleTime,
    playSound,
    spawnVictoryTombstone,
    clearPendingTombstoneSpawn,
    npcPhase,
    setNpcPhase,
    battleStartRef,
    prevModeRef,
    pauseStartRef,
    pauseDurationRef,
    rewindResurrection,
    setRewindResurrection,
    victoryElapsed,
    setVictoryElapsed,
    bestTime,
    setBestTime,
    showIntro,
    skipIntro,
    npcData,
    npcLevel,
    npcStats,
    xpReward,
    grantLootBag,
    getXpWithBonus,
    prepareBattleLoot,
    summons,
    setSummons,
    summonNpc,
    clearSummons,
    clearAllies,
    clearCoffins,
    coffinStartedRef,
    onSummonWrapperRef,
    summonsBleedUntilRef,
    progressDailyWeekly,
    charProgress,
    missingXp,
    getReplayDataRef,
    allies,
    coffins,
  } = setup;

  // A classe do NPC e a flag de alfa definem se esta luta tem direito ao
  // BattleOutro. Um único cálculo alimenta o modal, a API da cena e os sprites.
  const hasBattleOutro = canHaveBattleOutro(npcData.class, isAlfa);

  const {
    showVictory,
    triggerVictory,
    showDefeat,
    setShowDefeat,
    showOutro,
    showNpcOutro,
    showClear,
    showHighlight,
    highlightData,
    handleCloseHighlight,
    skipVictoryDelay,
    lastRewards,
    setLastRewards,
    handleCloseOutro,
    handleCloseNpcOutro,
    handleContinue,
  } = useBattleOutro({
    redirectTo,
    onVictory,
    getReplayData: () => getReplayDataRef.current(),
    showHighlightEnabled,
    hasBattleOutro,
  });

  const refs = useBattleRefs();

  const battleMana = useBattleMana();
  const battleManaRef = useLatestRef(battleMana);

  // Pausa dirigida pelo jogador: é o sinal que congela a Expansão de Domínio,
  // o intro de habilidade e os efeitos sonoros (o `isPaused` amplo também
  // cobre vitória/derrota/cutscenes, onde nada disso pode ser congelado).
  //
  // A pausa NÃO aborta a habilidade em curso: enquanto o menu está aberto o
  // golpe continua (a entidade gerada não pode sumir no meio do caminho).
  const { isMenuOpen, isMenuOpenRef } = useMenuPause();
  const { pauseAllPlaying, resumeAllPaused } = useSoundEffects();

  // Menu aberto congela os SFX em curso — pausa, não para: no fechamento cada
  // som retoma exatamente de onde estava (a música de fundo não entra aqui).
  useEffect(() => {
    if (!isMenuOpen) return;

    pauseAllPlaying();
    pauseAttackSounds();

    return () => {
      resumeAllPaused();
      resumeAttackSounds();
    };
  }, [isMenuOpen, pauseAllPlaying, resumeAllPaused]);

  useBattlePauseShift({
    isMenuOpen,
    freezeActionsUntilRef,
    timeRef: refs.timeRef,
  });

  const combatRef = useRef<{
    battle?: {
      playerMaxHp: number;
      setPlayerHP: (hp: number) => void;
      setNpcHP: (updater: (hp: number) => number) => void;
    };
    npc?: { x: number; y: number };
  } | null>(null);

  const honoredOneEnabled =
    getCharacterPassive(player.character, "honoredOne") != null && !training;

  const babidiPassiveEnabled = player.character === "babidi" && !training;

  const {
    honoredOneActiveRef,
    honoredOneActive,
    honoredSequence,
    honoredRegenActive,
    honoredFleeRef,
    surviveLethalHitRef: honoredSurviveLethalHitRef,
    resetHonoredOne,
    skipHonoredOne,
  } = useHonoredOne({
    enabled: honoredOneEnabled,
    player,
    setPlayer,
    playSound,
    refs,
    freezeActionsUntilRef,
    resetTimeScale,
    honoredRiseStartRef,
    honoredRiseStartYRef,
    honoredFallRef,
    onSkip: () => {
      // O skip do honored-one é chamado via UI; nada extra aqui.
    },
  });

  const babidiPassive = useBabidiPassive({
    enabled: babidiPassiveEnabled,
    player,
    setPlayer,
    getPlayerMaxHp: () => combatRef.current?.battle?.playerMaxHp ?? 0,
    setPlayerHP: (hp) => combatRef.current?.battle?.setPlayerHP?.(hp),
    getNpc: () =>
      (combatRef.current?.npc as NPCBattleState | undefined) ??
      ({ x: 0, y: 0 } as NPCBattleState),
    onExplode: (x: number, y: number) => {
      void x;
      void y;
      const battle = combatRef.current?.battle;
      if (!battle) return;
      const maxHp = battle.playerMaxHp || 0;
      const damage = Math.max(1, Math.floor(maxHp * 0.05));
      battle.setNpcHP((hp: number) => Math.max(0, hp - damage));
    },
    playSound,
    freezeActionsUntilRef,
  });

  const surviveLethalHitRef = babidiPassiveEnabled
    ? babidiPassive.surviveLethalHitRef
    : honoredSurviveLethalHitRef;

  const babidiClones = babidiPassive.clones;
  const babidiPassiveDebuff = babidiPassive.debuff;

  const isPausedRef = useRef(false);
  const lootActiveRef = useRef(false);

  const vastolordEndingRef = useRef<{ current: boolean }>({ current: false });
  const runDefeatRef = useRef<() => void>(() => {});
  const skillBonusRef = useRef<SkillBonus | null>(null);

  const cursedEnergyParams =
    getCharacterPassive(player.character, "cursedEnergy") != null;

  const {
    kokusenActive,
    kokusenFrame,
    onKokusenRef,
    blackFlashActive,
    blackFlashVariant,
    onBlackFlashRef,
    blinkVisual,
    triggerBlink,
    clearBlink,
    divergentFistActive,
    setDivergentFistActive,
    divergentFistRef,
    divergentFistFrame,
    clearDivergentFist,
    onDivergentFistConsumedRef,
    vastolordActive,
    vastolordRemainingMs,
    transformationFrame,
    triggerVastolord,
    resetVastolord,
    extendVastolord,
    skipVastolordTransform,
    vastolordUsedRef,
    vastolordActiveRef,
    vastolordMultiplierRef,
    bankaiActiveRef,
    berserkerMultiplierRef,
  } = useBattlePresentation({
    setup,
    audioSrc,
    training,
    isPausedRef,
    vastolordEndingRef,
    runDefeatRef,
  });

  const extendVastolordRef = useLatestRef(extendVastolord);

  // Fase 2 do hungryKing: a câmera foca o rei exatamente durante a invocação
  // (os hungryDeaths spawnam ao redor dele); depois desfoca para o jogador.
  const cameraFocusMs =
    npcType === "hungryKing" && npcPhase === 2
      ? INVOCATION_MS
      : CAMERA_FOCUS_MS;

  const cameraFocusHook = useCameraSequence({
    npcPhase,
    vastolordActive,
    enabled: rewindResurrection == null && !showVictory && !showDefeat,
    focusMs: cameraFocusMs,
    battleEnded: showVictory || showDefeat,
    modalShown:
      (showVictory || showDefeat) && showOutro == null && !showHighlight,
  });
  const cameraFocus = cameraFocusHook;

  // Foco de câmera disparado pelo uso de uma habilidade: consulta a spec da
  // habilidade e, se ela declarar foco, aplica na câmera.
  const triggerAbilityCameraFocus = useCallback(
    (characterId: CharacterId, abilityId: string) => {
      const spec = getAbilityCameraFocus(characterId, abilityId);
      if (!spec) return false;
      cameraFocusHook.triggerFocus(spec);
      return true;
    },
    [cameraFocusHook],
  );

  // Enquanto a câmera está focada (troca de fase do boss / transformação
  // vastolord), o jogador fica travado: movimento, ataque e ações são
  // bloqueados por `freezeActionsUntilRef` (lido no useBattleMovement e nos
  // handlers de ataque). O ataque já é bloqueado por `isPaused`, mas o
  // movimento só respeita o freeze — este efeito cobre esse gap. Usamos
  // `Math.max` para nunca encurtar um freeze já ativo (ex.: os 4s da
  // transformação vastolord começam antes do foco da câmera).
  useEffect(() => {
    if (!cameraFocus.isFrozen) return;
    freezeActionsUntilRef.current = Math.max(
      freezeActionsUntilRef.current,
      Date.now() + cameraFocusMs,
    );
  }, [cameraFocus.isFrozen, freezeActionsUntilRef, cameraFocusMs]);

  const isPaused =
    showVictory ||
    showDefeat ||
    showIntro ||
    showOutro != null ||
    showHighlight ||
    rewindResurrection != null ||
    isMenuOpen ||
    cameraFocus.isFrozen ||
    transformationFrame != null ||
    dialogueOpen;
  isPausedRef.current = isPaused;

  const performRewindRef = useRef<() => boolean>(() => false);

  /**
   * Passiva Forma Vastolord do marshadow: em vez de perder a batalha, revive com
   * 100% de HP e entra na forma por 10s (uma vez por batalha). A morte dispara
   * a animação de transformação (4s de `transformating/*`) com o som dedicado;
   * durante ela o jogador fica travado (`freezeActionsUntilRef`) e a batalha
   * pausada (`transformationFrame != null` no isPaused).
   */
  const tryVastolordRevivalRef = useLatestRef(() => {
    if (!getCharacterPassive(player.character, "vastolordForm")) return false;
    if (vastolordUsedRef.current || vastolordActiveRef.current) return false;

    vastolordUsedRef.current = true;
    battle.isEnding.current = false;
    battle.setPlayerHP(battle.playerMaxHp);
    setPlayer((p) => ({ ...p, state: "idle" }));
    playSound("vastolordTransformation");
    freezeActionsUntilRef.current = Math.max(
      freezeActionsUntilRef.current,
      Date.now() + VASTOLORD_TRANSFORM_MS,
    );
    triggerVastolord();
    return true;
  });

  const battleLootContentsRef = useRef<LootBagContents[]>([]);

  // Jogador local caído no co-op, aguardando o parceiro vencer ou cair.
  const [coopSpectator, setCoopSpectator] = useState(false);

  /**
   * Só é chamado quando a queda é definitiva: revive (rewind, Forma Vastolord),
   * troca de fase do boss e boneco de treino passam pelo mesmo gatilho de morte
   * e não podem tocar o som.
   */
  const playFatality = () => {
    playSound("fatality");
    logPlay("fatality");
  };

  const onPlayerDeathRef = useLatestRef(() => {
    if (rewindResurrection != null) {
      battle.isEnding.current = true;
      return;
    }

    if (training) {
      battle.resetBattle();
      return;
    }

    // PvP: cair encerra o round, não a batalha. Rewind fica de fora (voltaria
    // o HP do proxy do oponente, que não é deste cliente); a Forma Vastolord é
    // passiva do personagem e vale no duelo.
    if (coop?.pvp) {
      if (tryVastolordRevivalRef.current()) return;
      playFatality();
      setPlayer((p) => ({ ...p, state: "fallen" }));
      coop.pvpDownRef.current();
      return;
    }

    if (performRewindRef.current()) {
      playSound("returningTime");
      battle.isEnding.current = true;
      return;
    }

    if (tryVastolordRevivalRef.current()) {
      return;
    }

    playFatality();

    // Co-op (regra B do #538): quem cai vira espectador enquanto o parceiro
    // estiver de pé. O guest nunca decide a derrota sozinho — espera o
    // `battleEnd` do líder, que é quem enxerga os dois HPs.
    if (coop?.active && (!coop.authoritative || coop.remoteAlive)) {
      setCoopSpectator(true);
      setPlayer((p) => ({ ...p, state: "fallen" }));
      return;
    }

    const isHardMode = difficulty === "hard" || difficulty === "insano";
    const allOthersDefeated = CHARACTERS.filter(
      (c) => c !== player.character,
    ).every((c) => progress[c]?.battleHP === 0);

    if (isHardMode && allOthersDefeated) {
      for (const c of CHARACTERS) {
        setBattleHP(c, 1);
        setBattleMana(c, null);
      }
      setMode("explore");
      void navigate(-1);
      return;
    }

    runDefeatRef.current();
  });

  const onNpcDeathRef = useLatestRef(() => {
    // PvP: o HP do proxy chegar a 0 não decide nada — quem cai avisa
    // (`pvpDown`). Liberar o `isEnding` deixa a luta seguir se o oponente se
    // salvar (Forma Vastolord) e o HP dele voltar pelo próximo pacote.
    if (coop?.pvp) {
      battle.isEnding.current = false;
      return;
    }
    if (npcType === "trueVandinha" && (battle.npcPhase ?? 1) === 1) {
      battle.isEnding.current = false;
      return;
    }
    if (training) {
      battle.setNpcHP(battle.npcMaxHp);
      return;
    }
    playFatality();
    // Espectador do co-op vence com HP 0; salvar 0 marcaria o personagem como
    // derrotado (modo difícil) mesmo com a vitória da dupla.
    setBattleHP(player.character, Math.max(1, battle.playerHP));
    const mana = battleManaRef.current;
    if (mana) {
      setBattleMana(
        player.character,
        mana.playerMana >= mana.playerMaxMana ? null : mana.playerMana,
      );
    }
    reduceHunger(player.character, 5);
    recordWin(player.character);

    progressDailyWeekly("win_battle", 1);
    progressDailyWeekly("kill_any", 1);

    const npcClass = killCounter.npcDataRef.current.class;
    if (npcClass === "common") progressDailyWeekly("kill_common", 1);
    else if (npcClass === "rare") progressDailyWeekly("kill_rare", 1);
    else if (npcClass === "epic") progressDailyWeekly("kill_epic", 1);
    else if (npcClass === "boss") progressDailyWeekly("kill_boss", 1);

    const d = saveDataRef.current;
    saveGame({
      lastRoute: location.pathname,
      inventory: d.items,
      quests: d.quests,
      playerClass: d.playerClass,
      character: d.character,
    });
    const elapsed = computeElapsedBattleTime(
      battleStartRef,
      prevModeRef,
      pauseStartRef,
      pauseDurationRef,
    );
    setVictoryElapsed(elapsed);
    addBattleTime(player.character, Math.floor(elapsed / 1000));
    saveBestTime(npcType, elapsed);
    setBestTime(loadBestTime(npcType));
    spawnVictoryTombstone(npcType);
    killCounter.handleNpcDeath(
      killCounter.npcTypeRef.current,
      killCounter.npcDataRef.current.class,
      isAlfa,
    );

    skillBonusRef.current = getSkillBonus(battle.featsRef.current);
    const lootContents = prepareBattleLoot(skillBonusRef.current);
    battleLootContentsRef.current = lootContents;
    lootActiveRef.current = true;
    startBattleLoot(lootContents, npc.x, npc.y);
  });

  const combat = useBattleCombat({
    setup,
    refs,
    npcType,
    isAlfa,
    training: training ?? false,
    obstacles: map?.obstacles,
    PLAYER_SIZE,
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
    babidiPassiveDebuff,
    babidiPassiveActive: babidiPassive.active,
    vastolordMultiplierRef,
    bankaiActiveRef,
    berserkerMultiplierRef,
    vastolordActive,
    transformationFrame,
    extendVastolordRef,
    cursedEnergyEnabled: cursedEnergyParams,
    onKokusenRef,
    onBlackFlashRef,
    onDivergentFistConsumedRef,
    triggerBlink,
    divergentFistActive,
    divergentFistRef,
    setDivergentFistActive,
    coop,
  });

  combatRef.current = combat;

  const {
    battle,
    npc,
    charge,
    yvelWeapon,
    switchWeapon: handleWeaponSwitch,
    samuelWeapon,
    samuelSummoning,
    grimoirePress,
    grimoireRemaining,
    yvelBladeWorks,
    mageElements,
    yvelThrow,
    yvelFalling,
    mageSpells,
    yraSeals,
    gutsSkills,
    samuelWeaponSkills,
    escanorDomain,
    drikaArm,
    sigiloPhase,
    sigiloOpen,
    pentagramVisible,
    selectedArmIcon,
    openSigilo,
    closeSigilo,
    selectSigiloArm,
    grabFlipped,
    grabbedTimerRef,
    setIsGrabbed,
    killCounter,
    saveDataRef,
    npcRootedUntilRef,
    rootedSummonsUntilRef,
    npcEnchantUntilRef,
    controlsDisabled,
    comboCount,
    comboRank,
    comboProgress,
    nextRank,
    resetCombo,
    handleCursedEnergyConversion,
    handleBlink,
    handleActivateDivergentFist,
    playerProjectile,
    specialIntroActive,
    specialIntroCharacter,
    specialIntroForm,
    extraPunches,
    extraPunchSprite,
    killerQueen,
    bombTargets,
    killerQueenSprite,
    bombSprite,
    explosionSprite,
    ematronClone,
    clonePress,
    cloneRelease,
    cloneUsable,
    genkiDamaVisual,
    genkiDamaPress,
    genkiDamaRelease,
    genkiDamaUsable,
    vastolordLaser,
    vastolordLaserPress,
    vastolordLaserUsable,
    vastolordLaserStacks,
    kamehameha,
    kamehamehaPress,
    kamehamehaUsable,
    atomicHalo,
    atomicExplosion,
    atomicCuts,
    atomicFlash,
    atomicPress,
    atomicUsable,
    atomicRemaining,
    activeAbilityPress,
    laricell,
    bombKart,
    kartDomain,
    petSkillVisual,
    activeAbilityUsable,
    activeAbilityRemaining,
    specialIntroAbility,
    mugetsuSweep,
    domainExpansionActive,
    babidiDomainActive,
    babidiMachineGama,
    babidiMachineGamaControl,
    babidiMachineGamaSelfDestruct,
    babidiMachineGamaThrustersPress,
    babidiMachineGamaLaser,
    babidiMachineGamaShield,
    mugetsuBlink,
    disintegrating,
    domainExpansionPress,
    domainExpansionUsable,
    domainBurstActive,
    domainBackgroundActive,
    domainShattering,
    granReyCeroEffect,
    granReyCeroPress,
    granReyCeroUsable,
    granReyCeroRemaining,
    bankaiActive,
    bankaiActiveRemainingMs,
    bankaiPress,
    bankaiUsable,
    bankaiRemaining,
    babidiEnergyProjectiles,
    babidiMissileProjectiles,
    fishingNet,
    fishingNetPress,
    fishingNetUsable,
    fishingNetRemaining,
    babidiAttackVariant,
    babidiShieldSides,
    onBabidiShieldEnd,
    babidiBombDrop,
    babidiBombDropPress,
    babidiBombDropUsable,
    babidiBombDropRemaining,
    babidiToxicFormActive,
    babidiToxicFormPress,
    babidiToxicFormUsable,
    babidiToxicFormRemaining,
    sphere,
    sphereFocus,
    castActive,
    purpleHole,
    bluePress,
    blueUsable,
    redPress,
    redUsable,
    purplePress,
    purpleUsable,
    babidiResetPortals,
    hakai,
  } = combat;

  vastolordEndingRef.current = battle.isEnding;

  // Invocação do hungryKing na entrada da fase 2. A câmera está focada nele
  // (e a IA pausada), então a invocação é disparada aqui, no início do foco:
  // o rei entra na pose "pitch" e os hungryDeaths surgem ao redor dele.
  const hungryKingInvokeRef = useRef(false);
  useEffect(() => {
    if (npcPhase === 1) {
      hungryKingInvokeRef.current = false;
      return;
    }
    if (npcType !== "hungryKing" || npcPhase !== 2) return;
    if (!cameraFocus.isFrozen || hungryKingInvokeRef.current) return;
    hungryKingInvokeRef.current = true;

    npc.updateNpc({ state: "pitch" });

    // Ajusta a IA antes de desfocar: knownPhase evita o handlePhaseChange
    // resetar hasSummoned; summonEndTime encerra a pose "pitch" na hora.
    const hkAi = npc.ai?.hungryKing;
    if (hkAi) {
      hkAi.knownPhase = 2;
      hkAi.hasSummoned = true;
      hkAi.summonEndTime = Date.now() + INVOCATION_MS;
    }

    onSummonWrapperRef.current("hungryDeath");
  }, [cameraFocus.isFrozen, npcPhase, npcType, npc, onSummonWrapperRef]);

  const {
    notifications: lootNotifications,
    spawnLootNotification,
    clearNotifications: clearLootNotifications,
  } = useLootNotifications();

  const {
    bags: lootBags,
    isActive: lootActive,
    start: startBattleLoot,
  } = useBattleLoot({
    playerX: player.x,
    playerY: player.y,
    pet: battle.pet,
    setPet: battle.setPet,
    isPausedRef,
    onCollect: grantLootBag,
    onNotify: spawnLootNotification,
    onDone: () => {
      lootActiveRef.current = false;
      setLastRewards({
        ...aggregateRewards(
          battleLootContentsRef.current,
          getXpWithBonus(skillBonusRef.current),
        ),
        xpBonusLabel: skillBonusRef.current?.label,
      });
      triggerVictory();
    },
    playSound,
  });

  const {
    playerSnapshotRef,
    npcSnapshotRef,
    battleSnapshotRef,
    petSnapshotRef,
    comboSnapshotRef,
    comboActionRef,
    damageNumbersSnapshotRef,
    summonsSnapshotRef,
    npcProjectilesSnapshotRef,
  } = useBattleSnapshots({
    player,
    npc,
    battle,
    comboCount,
    comboRank,
    comboProgress,
    nextRank,
    summons,
    controlsDisabled,
  });

  const projectileSourcesRef = useLatestRef<ReplayProjectileSources>({
    npcProjectiles: npc.projectiles,
    playerProjectile,
    energyProjectiles: babidiEnergyProjectiles,
    missileProjectiles: babidiMissileProjectiles,
    bombDrop: babidiBombDrop,
    sphere,
    genkiDama: genkiDamaVisual,
  });

  const {
    isRecording,
    startRecording,
    stopRecording,
    getReplayData,
  } = useBattleRecording({
    playerRef: playerSnapshotRef,
    npcRef: npcSnapshotRef,
    battleRef: battleSnapshotRef,
    damageNumbersRef: damageNumbersSnapshotRef,
    summonsRef: summonsSnapshotRef,
    petRef: petSnapshotRef,
    comboRef: comboSnapshotRef,
    comboActionRef,
    projectileSourcesRef,
    npcType: training ? "__training" : npcType,
    npcLevel,
    npcClass: npcData.class,
    isAlfa,
    playerCharacter: player.character,
    playerLevel,
    background: background ?? "",
    audioSrc,
  });

  const wasIntroActiveRef = useRef(showIntro);

  useEffect(() => {
    getReplayDataRef.current = getReplayData;
  }, [getReplayData, getReplayDataRef]);

  useEffect(() => {
    if (wasIntroActiveRef.current && !showIntro) {
      startRecording();
    }
    wasIntroActiveRef.current = showIntro;
  }, [showIntro, startRecording]);

  useEffect(() => {
    if ((showVictory || showDefeat) && isRecording) {
      stopRecording();
    }
  }, [showVictory, showDefeat, isRecording, stopRecording]);

  const { reset: resetRewind, timePoliceVisible } = useRewind({
    character: player.character,
    rewindResurrection,
    setRewindResurrection,
    performRewindRef,
    setPlayer,
    setNpcPhase,
    setSummons,
    playerSnapshotRef,
    npcSnapshotRef,
    battleSnapshotRef,
    npcProjectilesSnapshotRef,
    summonsSnapshotRef,
    battle,
    npc,
    resetCombo,
  });

  const defeatProgress: number = useMemo(() => {
    if (showDefeat) {
      const totalPhases = npcData.class === "boss" ? 2 : 1;
      const currentPhase = battle.npcPhase ?? 1;
      const completedPhases = Math.max(0, currentPhase - 1);
      const hpProgress =
        battle.npcMaxHp > 0
          ? (battle.npcMaxHp - battle.npcHP) / battle.npcMaxHp
          : 0;
      const raw = (completedPhases + hpProgress) / totalPhases;
      return Math.min(1, Math.max(0, raw));
    }
    return 0;
  }, [
    showDefeat,
    battle.npcHP,
    battle.npcMaxHp,
    battle.npcPhase,
    npcData.class,
  ]);

  const { handleRetry: handleRetryBase, defeatElapsed, defeatCoinLoss } = useDefeatFlow({
    player,
    setBattleHP,
    setBattleMana,
    coins: progress[player.character]?.coins ?? 0,
    addCoins,
    reduceHunger,
    handleDefeat,
    clearPendingTombstoneSpawn,
    setShowDefeat,
    addBattleTime,
    battleStartRef,
    prevModeRef,
    pauseStartRef,
    pauseDurationRef,
    runDefeatRef,
    resetRewind,
    charge,
    startRecording,
    resetVastolord,
    vastolordUsedRef,
    resetHonoredOne,
    resetBabidiPassive: babidiPassive.reset,
    resetTimeScale,
    clearBlink,
    clearDivergentFist,
    divergentFistRef,
    setDivergentFistActive,
    forcePunchRef,
    clearSummons,
    clearAllies,
    clearCoffins,
    coffinStartedRef,
    npcRootedUntilRef,
    rootedSummonsUntilRef,
    summonsBleedUntilRef,
    npcEnchantUntilRef,
    isAlfa,
    summonNpc,
    npcType,
    battle,
    npc,
    resetBattleState,
    resetCombo,
    grabbedTimerRef,
    setIsGrabbed,
    resetPortals: babidiResetPortals,
  });

  const coopActive = coop?.active ?? false;
  const coopAuthoritative = coop?.authoritative ?? true;
  const coopRemoteAlive = coop?.remoteAlive ?? true;
  const isCoopGuest = coopActive && !coopAuthoritative;
  const isPvpRight = (coop?.pvp ?? false) && coop?.pvpSide === "right";
  const needsCustomSpawn = isCoopGuest || isPvpRight;

  /**
   * Põe o jogador local no próprio spawn. `BATTLE_DEFAULT_STATE` manda todo
   * mundo para `BATTLE_SPAWN.player`; o guest do co-op e o lado direito do
   * duelo precisam de outro ponto, senão nascem sobre o parceiro/oponente.
   */
  const applyLocalSpawn = useCallback(() => {
    if (isPvpRight) {
      setPlayer((p) => ({
        ...p,
        x: BATTLE_SPAWN.pvpRight.x,
        battleDirection: "left",
      }));
      return;
    }
    if (isCoopGuest) {
      setPlayer((p) => ({ ...p, x: BATTLE_SPAWN.coopPlayer.x }));
    }
  }, [isPvpRight, isCoopGuest, setPlayer]);

  // O guest nasce no spawn do parceiro: `BATTLE_DEFAULT_STATE` (aplicado pelo
  // `setMode("battle")` no mount e pelo `resetBattleState` do retry) põe todo
  // mundo em `BATTLE_SPAWN.player`, e os dois avatares ficavam sobrepostos.
  const coopSpawnedRef = useRef(false);
  useEffect(() => {
    if (!needsCustomSpawn || player.mode !== "battle") return;
    if (coopSpawnedRef.current) return;
    coopSpawnedRef.current = true;
    applyLocalSpawn();
  }, [needsCustomSpawn, player.mode, applyLocalSpawn]);

  // Líder caído + parceiro caído = derrota da dupla. O `runDefeat` liga o
  // `showDefeat`, que o `useOnlineBattle` transforma no `battleEnd` do guest.
  const coopDefeatRanRef = useRef(false);
  useEffect(() => {
    if (!coopSpectator || !coopActive || !coopAuthoritative) return;
    if (coopRemoteAlive || coopDefeatRanRef.current) return;
    coopDefeatRanRef.current = true;
    runDefeatRef.current();
  }, [coopSpectator, coopActive, coopAuthoritative, coopRemoteAlive]);

  const { startNewAttempt } = useBattleAttempt();
  const handleRetry = useCallback(() => {
    setCoopSpectator(false);
    coopDefeatRanRef.current = false;
    startNewAttempt();
    handleRetryBase();
    applyLocalSpawn();
  }, [startNewAttempt, handleRetryBase, applyLocalSpawn]);

  /**
   * Derrota local disparada de fora (guest recebendo o `battleEnd` do líder):
   * registra morte/tempo do próprio personagem, que o guest não fez ao cair
   * porque virou espectador.
   */
  const runCoopDefeat = useCallback(() => {
    runDefeatRef.current();
  }, []);

  // Intro do alfa hungryDog: câmera foca no alfa enquanto ele invoca (2s),
  // sem congelar a batalha (a animação é dirigida pela IA do NPC).
  const alfaIntroFocus: CameraFocus | null =
    isAlfa && npcType === "hungryDog" && npc.ai?.hungryDog?.phase === "intro"
      ? { entity: "npc", zoom: 1 }
      : null;

  const laserFocus = getLaserCameraFocus({
    playerState: player.state,
    specialIntroActive,
    specialIntroCharacter,
    specialIntroAbility,
    npcType,
    npcPhase,
    maugreloPhase2State: npc.ai?.maugrelo?.phase2State,
  });

  const { emoteAvailable, emoteUsable, emotePress, sitAvailable, sitPress } =
    useEmote({
      player,
      setPlayer,
      blocked: vastolordActive,
    });

  // O emote saiu da barra de habilidades: a cena apenas publica a ação já
  // validada para o menu flutuante de animações, que a oferece enquanto esta
  // batalha estiver montada.
  useBattleEmoteRegistration({
    available: emoteAvailable,
    usable: emoteUsable,
    trigger: emotePress,
    sitAvailable,
    sit: sitPress,
  });

  return buildBattleSceneApi({
    player,
    npc,
    battle,
    npcStats,
    npcLevel,
    npcClass: npcData.class,
    summons,
    allies,
    coffins,
    pet: battle.pet,
    petSkill: battle.petSkill,
    petSkillVisual,
    charProgress,
    missingXp,
    xpReward,
    lastRewards,
    showVictory,
    showDefeat,
    showOutro,
    showNpcOutro,
    hasBattleOutro,
    showClear,
    showHighlight,
    highlightData,
    handleCloseHighlight,
    handleCloseOutro,
    handleCloseNpcOutro,
    handleRetry,
    handleContinue,
    coopSpectator,
    runCoopDefeat,
    navigate,
    showIntro,
    skipIntro,
    skipVictoryDelay,
    comboCount,
    comboRank,
    comboProgress,
    nextRank,
    charge,
    defeatElapsed,
    defeatCoinLoss,
    victoryElapsed,
    bestTime,
    defeatProgress,
    grabFlipped,
    getReplayData,
    isRecording,
    training,
    controlsDisabled,
    battlePaused: isMenuOpen,
    showRetry: true,
    playerProjectile,
    killerQueen,
    bombTargets,
    killerQueenSprite,
    bombSprite,
    explosionSprite,
    extraPunches,
    extraPunchSprite,
    yvelWeapon,
    switchWeapon: handleWeaponSwitch,
    samuelWeapon,
    samuelSummoning,
    grimoirePress,
    grimoireRemaining,
    yvelBladeWorks,
    mageElements,
    yvelThrow,
    yvelFalling,
    mageSpells,
    yraSeals,
    gutsSkills,
    samuelWeaponSkills,
    escanorDomain,
    drikaArm,
    sigiloPhase,
    sigiloOpen,
    pentagramVisible,
    selectedArmIcon,
    openSigilo,
    closeSigilo,
    selectSigiloArm,
    convertCursedEnergy: handleCursedEnergyConversion,
    blink: handleBlink,
    blinkVisual,
    divergentFistActive,
    activateDivergentFist: handleActivateDivergentFist,
    divergentFistFrame,
    honoredOneActive,
    honoredSequence,
    skipHonoredOne,
    skipVastolordTransform,
    kokusenActive,
    kokusenFrame,
    blackFlashActive,
    blackFlashVariant,
    cameraFocus: cameraFocus.focus ?? alfaIntroFocus ?? laserFocus,
    triggerAbilityCameraFocus,
    vastolordActive,
    vastolordRemainingMs,
    vastolordTransformationFrame: transformationFrame,
    rewindResurrection,
    specialIntroActive,
    specialIntroCharacter,
    specialIntroForm,
    lootBags,
    lootActive,
    lootNotifications,
    clearLootNotifications,
    ematronClone,
    babidiClones,
    hakai,
    clonePress,
    cloneRelease,
    cloneUsable,
    genkiDamaVisual,
    genkiDamaPress,
    genkiDamaRelease,
    genkiDamaUsable,
    vastolordLaser,
    vastolordLaserPress,
    vastolordLaserUsable,
    vastolordLaserStacks,
    kamehameha,
    kamehamehaPress,
    kamehamehaUsable,
    specialIntroAbility,
    atomicHalo,
    atomicExplosion,
    atomicCuts,
    atomicFlash,
    atomicPress,
    atomicUsable,
    atomicRemaining,
    activeAbilityPress,
    laricell,
    bombKart,
    kartDomain,
    activeAbilityUsable,
    activeAbilityRemaining,
    mugetsuSweep,
    domainExpansionActive,
    babidiDomainActive,
    babidiMachineGama,
    babidiMachineGamaControl,
    babidiMachineGamaSelfDestruct,
    babidiMachineGamaThrustersPress,
    babidiMachineGamaLaser,
    babidiMachineGamaShield,
    mugetsuBlink,
    disintegrating,
    domainExpansionPress,
    domainExpansionUsable,
    domainBurstActive,
    domainBackgroundActive,
    domainShattering,
    granReyCeroEffect,
    granReyCeroPress,
    granReyCeroUsable,
    granReyCeroRemaining,
    bankaiActive,
    bankaiActiveRemainingMs,
    bankaiPress,
    bankaiUsable,
    bankaiRemaining,
    babidiEnergyProjectiles,
    babidiMissileProjectiles,
    fishingNet,
    fishingNetPress,
    fishingNetUsable,
    fishingNetRemaining,
    babidiAttackVariant,
    babidiShieldSides,
    onBabidiShieldEnd,
    babidiBombDrop,
    babidiBombDropPress,
    babidiBombDropUsable,
    babidiBombDropRemaining,
    babidiToxicFormActive,
    babidiToxicFormPress,
    babidiToxicFormUsable,
    babidiToxicFormRemaining,
    sphere,
    sphereFocus,
    castActive,
    purpleHole,
    bluePress,
    blueUsable,
    redPress,
    redUsable,
    purplePress,
    purpleUsable,
    rewinding: rewindResurrection != null,
    timePoliceVisible,
  });
}
