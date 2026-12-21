import { PlayerRewards } from "./PlayerRewards";
import { DailyRewardSection } from "./DailyReward";
import { MonthlyPassSection } from "./MonthlyPass";
import { PlayerCharSelect } from "./PlayerCharSelect";
import { PlayerStatsSections } from "./PlayerStatsSections";
import { usePlayerProfileStats } from "./usePlayerProfileStats";
import styles from "./styles.module.css";

export function Player() {
  const {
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
  } = usePlayerProfileStats();

  return (
    <div className="containerOfNavbar">
      <h2>
        {playerName}
        {playerTag && <span className={styles.playerTag}>{playerTag}</span>}
      </h2>
      {ranked && (
        <p className={styles.rankedInfo}>
          Rank: {ranked.league.name} • {ranked.pdd} PDD
        </p>
      )}

      {subView === "rewards" ? (
        <PlayerRewards
          rewards={rewards}
          selectedRewardIndex={selectedRewardIndex}
          onClaim={claim}
          onSelectIndex={setSelectedRewardIndex}
        />
      ) : (
        <div ref={scrollRef} className={`${styles.container} hideScrollbar`}>
          <PlayerCharSelect
            isSummaryView={isSummaryView}
            selectedChar={selectedChar}
            onSelectIndex={selectIndex}
          />

          <PlayerStatsSections
            isSummaryView={isSummaryView}
            selectedChar={selectedChar}
            summaryStats={summaryStats}
            characterStats={characterStats}
            progressStats={progressStats}
          />

          <button className={styles.rewardsButton} onClick={openRewards}>
            Recompensas
          </button>

          <DailyRewardSection
            canClaim={dailyCanClaim}
            timer={dailyTimer}
            hyperCoins={dailyHyperCoins}
            coinsMin={dailyCoinsMin}
            coinsMax={dailyCoinsMax}
            onClaim={claimDaily}
          />

          <MonthlyPassSection
            currentMonth={currentMonth}
            completedCount={completedCount}
            passTotal={passTotal}
            passPct={passPct}
            missions={passMissions}
            onClaimMission={claimPass}
          />
        </div>
      )}
    </div>
  );
}
