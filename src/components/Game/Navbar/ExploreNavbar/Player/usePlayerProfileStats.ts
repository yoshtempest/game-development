import { useEffect, useRef, useState } from "react";

import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { usePlayTime } from "@/contexts/Navbar/PlayTimeContext";
import { useBestiary } from "@/contexts/Navbar/BestiaryContext";
import { useTitles } from "@/contexts/Navbar/TitleContext";
import { useFlags } from "@/contexts/FlagContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { useAuth } from "@/contexts/AuthContext";
import { usePlayerMenu } from "@/hooks/menu/usePlayer";
import { useRewards } from "@/hooks/rewards/useRewards";
import { useDailyReward } from "@/hooks/rewards/useDailyReward";
import { useMonthlyPass } from "@/hooks/monthlyPass/useMonthlyPass";
import { CHARACTERS } from "@/data/characters/list";
import { CHARACTERS as CHARACTER_OPTIONS } from "@/data/options/characters";
import { TITLE_IDS } from "@/data/titles";
import { FLAGS } from "@/data/flags";
import { BESTIARY_NPC_ORDER } from "@/data/bestiary";
import { SIDE_QUESTS } from "@/data/quests/sidequests";
import {
  getDeaths,
  getStreakStats,
  getBlockCount,
  getDamageDealtStats,
  getDamageTakenStats,
  getHitsUsedStats,
  getAttacksUsedStats,
} from "@/utils/rewards";
import { getCharacterUnlockDate } from "@/utils/character/unlockDate";
import {
  getCharacterStats,
  getProgressStat,
  getSummaryStats,
} from "@/data/player/stats";
import { api, type RankedLeague } from "@/utils/api";

const FLAG_IDS = Object.keys(FLAGS) as FlagId[];

export function getPlayerCharLabel(char: string): string {
  const opt = CHARACTER_OPTIONS.find((c) => c.image === char);
  return opt?.name ?? char;
}

/**
 * Reúne todo o estado e os cálculos derivados da tela de perfil do jogador
 * (resumo, por personagem, progresso, recompensas e passe mensal).
 */
export function usePlayerProfileStats() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const claimRewardRef = useRef<(index: number) => boolean>(() => false);
  const rewardsCountRef = useRef(0);
  const { progress } = useCharacterProgress();
  const {
    playTime,
    battleTime,
    getTotalPlayTime,
    getTotalBattleTime,
    loginDays,
    firstLoginDate,
  } = usePlayTime();
  const { bestiary } = useBestiary();
  const { titlesData } = useTitles();
  const { flags } = useFlags();
  const {
    selectedChar,
    isSummaryView,
    subView,
    selectedRewardIndex,
    setSelectedRewardIndex,
    selectIndex,
    openRewards,
  } = usePlayerMenu(true, scrollRef, claimRewardRef, rewardsCountRef);
  const { rewards, claim } = useRewards();
  const {
    canClaim: dailyCanClaim,
    timer: dailyTimer,
    claim: claimDaily,
    hyperCoins: dailyHyperCoins,
    coinsMin: dailyCoinsMin,
    coinsMax: dailyCoinsMax,
  } = useDailyReward();
  const {
    missions: passMissions,
    currentMonth,
    completedCount,
    totalCount: passTotal,
    pct: passPct,
    claim: claimPass,
  } = useMonthlyPass();
  const { quests } = useQuests();
  const { user, isAuthenticated } = useAuth();
  const [ranked, setRanked] = useState<{
    pdd: number;
    league: RankedLeague;
  } | null>(null);

  const playerName = localStorage.getItem("playerName") || "Protagonista";
  const playerTag = user?.tag ? `#${user.tag}` : null;

  useEffect(() => {
    if (!isAuthenticated) {
      setRanked(null);
      return;
    }
    void api
      .getRankedMe()
      .then((res) => setRanked({ pdd: res.pdd, league: res.league }))
      .catch(() => {});
  }, [isAuthenticated]);

  const totalTitles = TITLE_IDS.length;
  const acquiredTitles = TITLE_IDS.filter(
    (id) => (titlesData.progress[id]?.level ?? 0) > 0,
  ).length;

  const totalNpcs = BESTIARY_NPC_ORDER.length;
  const encounteredNpcs = BESTIARY_NPC_ORDER.filter(
    (id) => bestiary[id]?.encountered,
  ).length;

  const totalStoryFlags = FLAG_IDS.length;
  const completedFlags = FLAG_IDS.filter((id) => flags.includes(id)).length;

  const maxLevelReached = Math.min(
    Math.max(...CHARACTERS.map((char) => progress[char]?.level ?? 0)),
    100,
  );

  const sideQuestIds = Object.keys(SIDE_QUESTS);
  const completedSideQuests = sideQuestIds.filter((id) => {
    const q = quests.find((q) => q.id === id);
    return q?.completed ?? false;
  }).length;
  const totalSideQuests = sideQuestIds.length;

  const totalPlayTime = getTotalPlayTime();
  const deaths = getDeaths();
  const streakStats = getStreakStats();
  const damageDealtStats = getDamageDealtStats();
  const damageTakenStats = getDamageTakenStats();
  const hitsUsedStats = getHitsUsedStats();
  const attacksUsedStats = getAttacksUsedStats();
  const blockCount = getBlockCount();

  const totalCoins = CHARACTERS.reduce(
    (sum, c) => sum + (progress[c]?.coins ?? 0),
    0,
  );
  const totalHyperCoins = CHARACTERS.reduce(
    (sum, c) => sum + (progress[c]?.hyperCoins ?? 0),
    0,
  );

  const summaryStats = getSummaryStats({
    totalPlayTime,
    totalBattleTime: getTotalBattleTime(),
    coins: totalCoins,
    hyperCoins: totalHyperCoins,
    loginDays,
    totalKills: titlesData.totalKills,
    bestStreak: streakStats.bestStreak,
    totalDeaths: deaths.total,
    damageDealt: damageDealtStats.total,
    damageTaken: damageTakenStats.total,
    blocks: blockCount.total,
    hitsUsed: hitsUsedStats.total,
    attacksUsed: attacksUsedStats.total,
  });

  const unlockDate = getCharacterUnlockDate(selectedChar, firstLoginDate);

  const characterStats = getCharacterStats({
    totalPlayTime: playTime[selectedChar],
    unlockedDate: unlockDate,
    totalBattleTime: battleTime[selectedChar] ?? 0,
    coins: progress[selectedChar]?.coins ?? 0,
    hyperCoins: progress[selectedChar]?.hyperCoins ?? 0,
    totalKills: progress[selectedChar]?.kills ?? 0,
    bestStreak: streakStats.bestStreakPerCharacter[selectedChar] ?? 0,
    totalDeaths: deaths.perCharacter[selectedChar] ?? 0,
    damageDealt: damageDealtStats.perCharacter[selectedChar] ?? 0,
    damageTaken: damageTakenStats.perCharacter[selectedChar] ?? 0,
    blocks: blockCount.perCharacter[selectedChar] ?? 0,
    hitsUsed: hitsUsedStats.perCharacter[selectedChar] ?? 0,
    attacksUsed: attacksUsedStats.perCharacter[selectedChar] ?? 0,
  });

  claimRewardRef.current = (index: number): boolean => {
    const r = rewards[index];
    if (r?.canClaim) {
      claim(r.id);
      return true;
    }
    return false;
  };
  rewardsCountRef.current = rewards.length;

  const progressStats = getProgressStat({
    acquiredTitles,
    totalTitles,
    encounteredNpcs,
    totalNpcs,
    completedFlags,
    totalStoryFlags,
    maxLevelReached,
    completedSideQuests,
    totalSideQuests,
  });

  return {
    scrollRef,
    selectedChar,
    isSummaryView,
    subView,
    selectedRewardIndex,
    setSelectedRewardIndex,
    selectIndex,
    openRewards,
    rewards,
    claim,
    dailyCanClaim,
    dailyTimer,
    claimDaily,
    dailyHyperCoins,
    dailyCoinsMin,
    dailyCoinsMax,
    passMissions,
    currentMonth,
    completedCount,
    passTotal,
    passPct,
    claimPass,
    playerName,
    playerTag,
    ranked,
    summaryStats,
    characterStats,
    progressStats,
  };
}
