import { useRef, useState } from "react";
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
import { getNpcLevel, isNpcType, NPCS } from "@/data/npc";
import { getRematchLevel } from "@/gameRules/npc/scaledLevel";
import { useBestiary } from "@/contexts/Navbar/BestiaryContext";
import { getBattlePlayerLevel } from "./useBattleStageSetupHelpers";
import { useStageBattleInfo } from "./useStageBattleInfo";
import { useStagePauseTracking } from "./useStagePauseTracking";
import { useStageSummonSetup } from "./useStageSummonSetup";
import { useBattleRewards } from "@/hooks/battle/rewards/useRewards";
import { useSummons } from "@/hooks/battle/summon/useSummons";
import { useAllies } from "@/hooks/battle/summon/useAllies";
import { useCoffinAnimation } from "@/hooks/battle/summon/coffinAnimation/useCoffinAnimation";
import { getPetSkillDefinition } from "@/data/characters/pets/petSkills";
import { getEquipmentStatsBonus } from "@/gameRules/battle/equipment";
import { combatService } from "@/services/combat";
import { loadBestTime } from "@/utils/bestTime";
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
  /** Nível temporário do jogador em lutas roteirizadas (ex.: Natsuki Nv.50, #933). */
  forcedPlayerLevel?: number;
  /** Treino e duelo: o nível do NPC não acompanha o jogador. */
  fixedNpcLevel?: boolean;
};

export function useBattleStageSetup({
  npcType,
  npcLevelProp,
  isAlfa,
  playerCount = 1,
  pvpFriendly = false,
  forcedPlayerLevel,
  fixedNpcLevel = false,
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
    parryTapsRef,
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
    addCoins,
    getXPToNextLevel,
    setBattleHP,
    setBattleMana,
  } = useCharacterProgress();
  const playerLevel = getBattlePlayerLevel(
    pvpFriendly,
    progress[player.character]?.level,
    forcedPlayerLevel,
  );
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

  const { prevModeRef, pauseStartRef, pauseDurationRef } =
    useStagePauseTracking(player.mode);

  const { showIntro, skipIntro } = useBattleIntro();

  // Fonte única do multiplicador: o mesmo número alimenta o HUD/battleInfo e o
  // combate real (`useBattleCombat` → `useSystem` → `useStats`/`useNpcBattle`).
  const npcStatMultiplier = getNpcStatMultiplier(isAlfa, playerCount);

  const { getKills } = useBestiary();
  // No co-op cada cliente resolve o próprio nível de NPC; se ele dependesse do
  // jogador, líder e convidado lutariam contra chefes diferentes.
  const canScaleLevel = !fixedNpcLevel && playerCount === 1;
  const storyLevel = getNpcLevel(npcType);
  const defaultLevel =
    canScaleLevel && isNpcType(npcType)
      ? getRematchLevel({
          storyLevel,
          npcClass: NPCS[npcType].class,
          kills: getKills(npcType),
          playerLevel,
        })
      : storyLevel;

  const { npcData, npcLevel, npcStats } = useNpcSetup(
    npcType,
    difficulty,
    npcLevelProp ?? defaultLevel,
    npcStatMultiplier,
  );

  useStageBattleInfo({ npcType, npcLevel, npcData, npcStats });

  const equipmentBonus = getEquipmentStatsBonus(player.character);
  const totalLuck =
    progress[player.character].stats.luck + (equipmentBonus.luck ?? 0);
  const luckBonus = combatService.getLuckBonus(totalLuck);

  const { xpReward, getXpWithBonus, prepareBattleLoot, grantLootBag, giveSummonRewards } =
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

  const { coffinStartedRef, summonNpcRef, onSummonWrapperRef } =
    useStageSummonSetup({
      isAlfa,
      npcType,
      npcPhaseRef,
      playSound,
      beginCoffinSequence,
      player,
      summonNpc,
    });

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
    parryTapsRef,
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
    addCoins,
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
    getXpWithBonus,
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
