import { BattleClear } from "@/components/Game/Battle/Modal/Clear";
import { BattleOutro } from "@/components/Game/Battle/Modal/Outro";
import { BattleNpcOutro } from "@/components/Game/Battle/Modal/Outro/Npc";
import { BattleHighlight } from "@/components/Game/Battle/Modal/Highlight";
import { VictoryModal } from "@/components/Game/Battle/Modal/Victory";
import { DefeatModal } from "@/components/Game/Battle/Modal/Defeat";
import { getOpponentOutroResult } from "@/gameRules/battle/outro";
import type { Props } from "./types";

export function BattleModals(props: Props) {
  const {
    showClear,
    isTraining,
    showOutro,
    showNpcOutro,
    hasBattleOutro,
    handleCloseOutro,
    handleCloseNpcOutro,
    playerCharacter,
    showHighlight,
    highlightData,
    getSceneShot,
    handleCloseHighlight,
    showVictory,
    npcType,
    npcLevel,
    xpReward,
    lastRewards,
    handleContinue,
    skipVictoryDelay,
    victoryElapsed,
    bestTime,
    getReplayData,
    isAlfa,
    isPvp,
    titleProgressSnapshot,
    showDefeat,
    handleRetry,
    navigate,
    defeatProgress,
    defeatElapsed,
    defeatCoinLoss,
    showRetry,
  } = props;

  // Fala do NPC: o resultado é o inverso do player (vitória do NPC na derrota).
  const npcOutroResult = getOpponentOutroResult(
    showVictory ? "victory" : "defeat",
  );

  return (
    <>
      {hasBattleOutro && showClear && !isTraining && (
        <BattleClear character={playerCharacter}/>
      )}
      {hasBattleOutro && showNpcOutro && !isTraining && (
        <BattleNpcOutro
          npcType={npcType}
          result={npcOutroResult}
          isAlfa={isAlfa}
          onNext={handleCloseNpcOutro}
        />
      )}
      {hasBattleOutro && showOutro && !isTraining && (
        <BattleOutro
          character={playerCharacter}
          type={showOutro}
          npcType={isPvp ? undefined : npcType}
          isAlfa={isAlfa}
          onNext={handleCloseOutro}
        />
      )}

      {!showOutro && !showNpcOutro && showHighlight && highlightData && !isTraining && (
        <BattleHighlight
          replay={highlightData}
          getSceneShot={getSceneShot}
          onClose={handleCloseHighlight}
        />
      )}

      {!showOutro && !showHighlight && !showNpcOutro && showVictory && !isTraining && (
        <VictoryModal
          isOpen={showVictory}
          character={playerCharacter}
          enemyType={npcType}
          enemyLevel={npcLevel}
          xpReward={xpReward}
          rewards={lastRewards}
          onContinue={handleContinue}
          skipDelay={skipVictoryDelay}
          elapsed={victoryElapsed}
          bestTime={bestTime}
          getReplayData={getReplayData}
          isAlfa={isAlfa}
          titleProgressSnapshot={titleProgressSnapshot}
        />
      )}

      {!showOutro && !showHighlight && !showNpcOutro && showDefeat && !isTraining && (
        <DefeatModal
          isOpen={showDefeat}
          onContinue={handleRetry}
          onBack={() => navigate(-1)}
          progress={defeatProgress}
          elapsed={defeatElapsed}
          coinLoss={defeatCoinLoss}
          bestTime={bestTime}
          showRetry={showRetry}
        />
      )}
    </>
  );
}
