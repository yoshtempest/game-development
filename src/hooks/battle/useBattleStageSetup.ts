import { useEffect, useRef, useState } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { usePetProgress } from "@/contexts/Progress/PetProgressContext";
import { petStarsFromEnhance } from "@/data/characters/pets/petProgress";
import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { useTitles } from "@/contexts/Navbar/TitleContext";
import { usePlayTimeActions } from "@/contexts/Navbar/PlayTimeContext";
import { useSettings } from "@/hooks/settings/useSetting";
import { useTombstones } from "@/contexts/Item/TombstoneContext";
import { useNpcSetup } from "@/hooks/battle/npc/useSetup";
import { getNpcStatMultiplier } from "@/gameRules/npc/npcStats";
import { FRIENDLY_PVP_LEVEL } from "@/gameRules/battle/friendlyPvp";
import {
  getNpcLevel,
  getBattleCompanions,
  COMPANION_SPAWN_GAP,
} from "@/data/npc";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import { useBattleRewards } from "@/hooks/battle/rewards/useRewards";
import { useSummons } from "@/hooks/battle/summon/useSummons";
import { useAllies } from "@/hooks/battle/summon/useAllies";
import { useCoffinAnimation } from "@/hooks/battle/summon/coffinAnimation/useCoffinAnimation";
import { getPetSkillDefinition } from "@/data/characters/pets/petSkills";
import { getEquipmentStatsBonus } from "@/gameRules/battle/equipment";
import { combatService } from "@/services/combat";
import { loadBestTime } from "@/utils/bestTime";
import { buildSummonWrapper } from "@/gameRules/battle/petSkill/buildSummonWrapper";
import { useBattleInfo } from "@/contexts/Battle/BattleInfoContext";
import { useBattleIntro } from "@/hooks/battle/modals/useIntro";
import type { ReplayData } from "@/utils/types/replay";
import type { RewindResurrection } from "@/utils/types/battle/rewind";

type Props = {
  npcType: string;
  npcLevelProp?: number;
  isAlfa: boolean;
  playerCount?: number;
  /** Luta amistosa: nível efetivo fixo em 100 para gates de habilidade. */
  pvpFriendly?: boolean;
};

export function useBattleStageSetup({
  npcType,
  npcLevelProp,
  isAlfa,
  playerCount = 1,
  pvpFriendly = false,
}: Props) {
  const {
    player,
    setPlayer,
    setMode,
    attack,
    startAbility,
    resetBattleState,
    difficulty,
    playerClass,
    setPlayerState,
    lastBlockPressRef,
    lastAttackPressRef,
    battleTenacityRef,
    freezeActionsUntilRef,
    forcePunchRef,
    ematronComboMultiplierRef,
    ematronComboActiveRef,
    ematronComboAirActiveRef,
    ematronComboStepIndexRef,
    basicComboActiveRef,
    basicComboStepIndexRef,
    setTimeScale,
    resetTimeScale,
    timeScaleRef,
    honoredRiseStartRef,
    honoredRiseStartYRef,
    honoredFallRef,
    genkiDamaRiseStartRef,
    genkiDamaRiseStartYRef,
  } = usePlayer();

  const {
    progress,
    reduceHunger,
    getXPToNextLevel,
    setBattleHP,
    setBattleMana,
  } = useCharacterProgress();
  const playerLevel = pvpFriendly
    ? FRIENDLY_PVP_LEVEL
    : (progress[player.character]?.level ?? 1);
  const { getPetProgress } = usePetProgress();
  const { getEquippedInfo } = useEquipment();
  const { showHighlight: showHighlightEnabled } = useSettings();
  const petInfo = getEquippedInfo(player.character, "pet");
  const petStars = petInfo ? petStarsFromEnhance(petInfo.enhance) : 1;
  const petLevel = petInfo ? getPetProgress(petInfo.id, petStars).level : 1;
  const petId = petInfo?.id ?? null;
  const petSkillDef = petId ? getPetSkillDefinition(petId) : null;
  const { items: inventoryItems, closeInventory } = useInventory();
  const { quests, progressDailyWeekly } = useQuests();
  const { closeNavbar } = useNavbar();
  const {
    handleDefeat,
    incrementBlockCounter,
    incrementDamageTaken,
    incrementDamageDealt,
    incrementDodgeCounter,
  } = useTitles();

  const { addBattleTime } = usePlayTimeActions();

  const { playSound } = useSoundEffects();
  const { spawnVictoryTombstone, clearPendingTombstoneSpawn } = useTombstones();

  const [npcPhase, setNpcPhase] = useState(1);
  const [npcArmorBonus, setNpcArmorBonus] = useState(0);
  const npcPhaseRef = useLatestRef(npcPhase);
  const [isPhaseTransitioning, setIsPhaseTransitioning] = useState(false);

  const battleStartRef = useRef(Date.now());
  const savedPlayerHPRef = useRef(progress[player.character]?.battleHP ?? null);
  const [rewindResurrection, setRewindResurrection] =
    useState<RewindResurrection | null>(null);
  const [victoryElapsed, setVictoryElapsed] = useState(0);
  const [bestTime, setBestTime] = useState(loadBestTime(npcType));

  const prevModeRef = useRef(player.mode);
  const pauseStartRef = useRef(0);
  const pauseDurationRef = useRef(0);

  useEffect(() => {
    if (prevModeRef.current !== "menu" && player.mode === "menu") {
      pauseStartRef.current = Date.now();
    } else if (prevModeRef.current === "menu" && player.mode !== "menu") {
      pauseDurationRef.current += Date.now() - pauseStartRef.current;
    }
    prevModeRef.current = player.mode;
  }, [player.mode]);

  const { showIntro, skipIntro } = useBattleIntro();

  // Fonte única do multiplicador: o mesmo número alimenta o HUD/battleInfo e o
  // combate real (`useBattleCombat` → `useSystem` → `useStats`/`useNpcBattle`).
  const npcStatMultiplier = getNpcStatMultiplier(isAlfa, playerCount);

  const { npcData, npcLevel, npcStats } = useNpcSetup(
    npcType,
    difficulty,
    npcLevelProp ?? getNpcLevel(npcType),
    npcStatMultiplier,
  );

  const battleInfoCtx = useBattleInfo();
  const battleInfoCtxRef = useLatestRef(battleInfoCtx);

  useEffect(() => {
    const battleInfo = battleInfoCtxRef.current;
    battleInfo?.setBattleInfo({
      npcType,
      npcLevel,
      npcClass: npcData.class,
      npcHp: npcStats.hp,
      npcDamage: npcStats.damage,
      npcArmor: npcStats.armor,
    });
    return () => {
      battleInfo?.clearBattleInfo();
    };
  }, [
    npcType,
    npcLevel,
    npcData.class,
    npcStats.hp,
    npcStats.damage,
    npcStats.armor,
    battleInfoCtxRef,
  ]);

  const equipmentBonus = getEquipmentStatsBonus(player.character);
  const totalLuck =
    progress[player.character].stats.luck + (equipmentBonus.luck ?? 0);
  const luckBonus = combatService.getLuckBonus(totalLuck);

  const { xpReward, prepareBattleLoot, grantLootBag, giveSummonRewards } =
    useBattleRewards({
      npcClass: npcData.class,
      npcLevel,
      npcType,
      luckBonus,
      isAlfa,
    });

  const { summons, setSummons, summonNpc, clearSummons, updateNpcPosition } =
    useSummons({
      npcLevel,
      difficulty,
      playerX: player.x,
      playerGroundY: player.groundY,
    });

  const summonsBleedUntilRef = useRef<Record<string, number>>({});

  const { allies, setAllies, summonAlly, clearAllies } = useAllies({
    npcLevel,
    difficulty,
    playerX: player.x,
    playerGroundY: player.groundY,
  });

  const {
    coffins,
    beginSequence: beginCoffinSequence,
    clearCoffins,
  } = useCoffinAnimation();

  const coffinStartedRef = useRef(false);
  const summonNpcRef = useLatestRef(summonNpc);

  const alfaSummonsSpawnedRef = useRef(false);
  useEffect(() => {
    // O alfa hungryDog usa o cenário "invocação": os aliados surgem correndo
    // pela direita durante a intro (2s), então não spawna summons no início.
    if (!isAlfa || npcType === "hungryDog" || alfaSummonsSpawnedRef.current)
      return;
    alfaSummonsSpawnedRef.current = true;
    summonNpc(npcType);
    summonNpc(npcType);
  }, [isAlfa, npcType, summonNpc]);

  /**
   * Companheiros (`BATTLE_COMPANIONS`) entram junto com o NPC principal, uma
   * vez por montagem — o retry respawna no `useDefeatFlow`, depois do
   * `clearSummons`.
   */
  const companionsSpawnedRef = useRef(false);
  useEffect(() => {
    if (companionsSpawnedRef.current) return;
    companionsSpawnedRef.current = true;
    for (const companion of getBattleCompanions(npcType)) {
      summonNpc(companion, BATTLE_SPAWN.npc.x - COMPANION_SPAWN_GAP);
    }
  }, [npcType, summonNpc]);

  const onSummonWrapperRef = useLatestRef(
    buildSummonWrapper({
      npcType,
      npcPhaseRef,
      coffinStartedRef,
      playSound,
      beginCoffinSequence,
      player,
      summonNpcRef,
    }),
  );

  const charProgress = progress[player.character];
  const xpNeeded = getXPToNextLevel(charProgress.level);
  const missingXp = xpNeeded - charProgress.xp;

  // useRef (e não useLatestRef): este ref é preenchido externamente pelo
  // useBattleScene com o `getReplayData` da gravação. useLatestRef reatribuiria
  // `() => null` a cada render e apagaria essa atribuição, fazendo o highlight
  // nunca encontrar frames. useRef preserva a atribuição entre renders.
  const getReplayDataRef = useRef<() => ReplayData | null>(() => null);

  return {
    player,
    setPlayer,
    setMode,
    attack,
    startAbility,
    resetBattleState,
    difficulty,
    playerClass,
    setPlayerState,
    lastBlockPressRef,
    lastAttackPressRef,
    battleTenacityRef,
    freezeActionsUntilRef,
    forcePunchRef,
    ematronComboMultiplierRef,
    ematronComboActiveRef,
    ematronComboAirActiveRef,
    ematronComboStepIndexRef,
    basicComboActiveRef,
    basicComboStepIndexRef,
    setTimeScale,
    resetTimeScale,
    timeScaleRef,
    honoredRiseStartRef,
    honoredRiseStartYRef,
    honoredFallRef,
    genkiDamaRiseStartRef,
    genkiDamaRiseStartYRef,
    progress,
    reduceHunger,
    setBattleHP,
    setBattleMana,
    playerLevel,
    getEquippedInfo,
    showHighlightEnabled,
    petStars,
    petLevel,
    petId,
    petSkillDef,
    inventoryItems,
    closeInventory,
    quests,
    progressDailyWeekly,
    closeNavbar,
    handleDefeat,
    incrementBlockCounter,
    incrementDamageTaken,
    incrementDamageDealt,
    incrementDodgeCounter,
    addBattleTime,
    playSound,
    spawnVictoryTombstone,
    clearPendingTombstoneSpawn,
    npcPhase,
    setNpcPhase,
    npcArmorBonus,
    setNpcArmorBonus,
    npcPhaseRef,
    isPhaseTransitioning,
    setIsPhaseTransitioning,
    battleStartRef,
    savedPlayerHPRef,
    rewindResurrection,
    setRewindResurrection,
    victoryElapsed,
    setVictoryElapsed,
    bestTime,
    setBestTime,
    prevModeRef,
    pauseStartRef,
    pauseDurationRef,
    showIntro,
    skipIntro,
    npcData,
    npcLevel,
    npcStats,
    npcStatMultiplier,
    xpReward,
    prepareBattleLoot,
    grantLootBag,
    giveSummonRewards,
    summons,
    setSummons,
    summonNpc,
    clearSummons,
    updateNpcPosition,
    summonsBleedUntilRef,
    allies,
    setAllies,
    summonAlly,
    clearAllies,
    coffins,
    beginCoffinSequence,
    clearCoffins,
    coffinStartedRef,
    summonNpcRef,
    onSummonWrapperRef,
    charProgress,
    missingXp,
    getReplayDataRef,
  };
}
