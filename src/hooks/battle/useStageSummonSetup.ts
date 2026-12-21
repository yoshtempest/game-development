import { useEffect, useRef } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import { buildSummonWrapper } from "@/gameRules/battle/petSkill/buildSummonWrapper";

import { getInitialCompanionSpawns } from "./useBattleStageSetupHelpers";

type WrapperArgs = Parameters<typeof buildSummonWrapper>[0];
type SummonNpc = (
  npcType: string,
  overrideX?: number,
  options?: { level?: number; statMultiplier?: number },
) => void;

type Params = {
  isAlfa: boolean;
  npcType: string;
  npcPhaseRef: WrapperArgs["npcPhaseRef"];
  playSound: WrapperArgs["playSound"];
  beginCoffinSequence: WrapperArgs["beginCoffinSequence"];
  player: Player;
  summonNpc: SummonNpc;
};

/**
 * Spawns iniciais de aliados (alfa e companheiros) e o wrapper de invocação
 * da fase atual. Centralizado para o `useBattleStageSetup` só expor os refs.
 */
export function useStageSummonSetup({
  isAlfa,
  npcType,
  npcPhaseRef,
  playSound,
  beginCoffinSequence,
  player,
  summonNpc,
}: Params) {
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
    for (const companion of getInitialCompanionSpawns(npcType)) {
      summonNpc(companion.type, companion.x);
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

  return { coffinStartedRef, summonNpcRef, onSummonWrapperRef };
}
