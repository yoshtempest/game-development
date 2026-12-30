import type { Props } from "./types";
import { useCallback, useState } from "react";
import { computeElapsedBattleTime } from "@/hooks/battle/time/computeElapsedBattleTime";
import { incrementDeath, recordDefeat } from "@/utils/rewards";
import { DEFEAT_HUNGER_COST, getDefeatCoinLoss } from "@/gameRules/battle/defeatCost";
import { getBattleCompanions, COMPANION_SPAWN_GAP } from "@/data/npc";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";

export function useDefeatFlow({
  player,
  setBattleHP,
  setBattleMana,
  coins,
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
  resetBabidiPassive,
  resetTimeScale,
  clearBlink,
  clearDivergentFist,
  divergentFistRef,
  setDivergentFistActive,
  forcePunchRef,
  freezeActionsUntilRef,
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
  resetPortals,
  grabbedTimerRef,
  setIsGrabbed,
}: Props) {
  const [defeatElapsed, setDefeatElapsed] = useState(0);
  const [defeatCoinLoss, setDefeatCoinLoss] = useState(0);

  const runDefeat = useCallback(() => {
    setBattleHP(player.character, null);
    setBattleMana(player.character, null);
    incrementDeath(player.character);
    handleDefeat();
    recordDefeat();
    const coinLoss = getDefeatCoinLoss(coins);
    if (coinLoss > 0) addCoins(player.character, -coinLoss);
    setDefeatCoinLoss(coinLoss);
    reduceHunger(player.character, DEFEAT_HUNGER_COST);
    clearPendingTombstoneSpawn();
    setShowDefeat(true);
    const elapsed = computeElapsedBattleTime(
      battleStartRef,
      prevModeRef,
      pauseStartRef,
      pauseDurationRef,
    );
    setDefeatElapsed(elapsed);
    addBattleTime(player.character, Math.floor(elapsed / 1000));
  }, [
    player.character,
    setBattleHP,
    setBattleMana,
    coins,
    addCoins,
    reduceHunger,
    handleDefeat,
    clearPendingTombstoneSpawn,
    setShowDefeat,
    battleStartRef,
    prevModeRef,
    pauseStartRef,
    pauseDurationRef,
    addBattleTime,
  ]);

  runDefeatRef.current = runDefeat;

  const handleRetry = useCallback(() => {
    charge.cancelCharge();
    resetRewind();
    setShowDefeat(false);
    resetVastolord();
    vastolordUsedRef.current = false;
    resetHonoredOne();
    resetBabidiPassive?.();
    resetTimeScale();
    clearBlink();
    clearDivergentFist();
    divergentFistRef.current = false;
    setDivergentFistActive(false);
    forcePunchRef.current = false;
    freezeActionsUntilRef.current = 0;
    clearSummons();
    clearAllies();
    clearCoffins();
    coffinStartedRef.current = false;
    npcRootedUntilRef.current = 0;
    npcEnchantUntilRef.current = { burn: 0, freeze: 0, poison: 0, bleed: 0 };
    rootedSummonsUntilRef.current = {};
    summonsBleedUntilRef.current = {};
    // O alfa hungryDog invoca os minions na intro dele, que reaparece no retry
    // (resetNpc apaga npc.ai → phase volta para "intro"). Pré-summonar aqui
    // dobraria os minions: 2 direto no meio + 2 da intro da nova tentativa.
    if (isAlfa && npcType !== "hungryDog") {
      summonNpc(npcType);
      summonNpc(npcType);
    }
    for (const companion of getBattleCompanions(npcType)) {
      summonNpc(companion, BATTLE_SPAWN.npc.x - COMPANION_SPAWN_GAP);
    }
    battle.resetBattle();
    npc.resetNpc();
    resetBattleState();
    resetCombo();
    // Os portais do babidi vivem fora do estado da batalha: sem este reset a
    // nova tentativa já começaria com os portais fincados no mapa.
    resetPortals();
    battleStartRef.current = Date.now();
    pauseDurationRef.current = 0;
    if (grabbedTimerRef.current) clearTimeout(grabbedTimerRef.current);
    grabbedTimerRef.current = null;
    setIsGrabbed(false);
    startRecording();
  }, [
    charge,
    resetRewind,
    setShowDefeat,
    resetVastolord,
    vastolordUsedRef,
    resetHonoredOne,
    resetBabidiPassive,
    resetTimeScale,
    clearBlink,
    clearDivergentFist,
    divergentFistRef,
    setDivergentFistActive,
    forcePunchRef,
    freezeActionsUntilRef,
    clearSummons,
    clearAllies,
    clearCoffins,
    coffinStartedRef,
    npcRootedUntilRef,
    npcEnchantUntilRef,
    rootedSummonsUntilRef,
    summonsBleedUntilRef,
    isAlfa,
    summonNpc,
    npcType,
    battle,
    npc,
    resetBattleState,
    resetCombo,
    resetPortals,
    battleStartRef,
    pauseDurationRef,
    grabbedTimerRef,
    setIsGrabbed,
    startRecording,
  ]);

  return {
    runDefeat,
    handleRetry,
    defeatElapsed,
    defeatCoinLoss,
  };
}
