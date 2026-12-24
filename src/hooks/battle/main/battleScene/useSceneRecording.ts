import { useEffect, useRef } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useBattleOutro } from "@/hooks/battle/modals/useOutro";
import { useBattleStageSetup } from "@/hooks/battle/useBattleStageSetup";
import { useBattleCombat } from "@/hooks/battle/main/battleCombat/useBattleCombat";
import { useBattleRecording } from "@/hooks/battle/recording/battleRecording/useBattleRecording";
import type { ReplayProjectileSources } from "@/hooks/battle/recording/buildReplayProjectiles";
import { useBattleSnapshots } from "@/hooks/battle/time/battleSnapshots/useBattleSnapshots";
import type { ReplayFrame } from "@/utils/types/replay";
import type { BattleSceneProps } from "./types";

type Params = {
  setup: ReturnType<typeof useBattleStageSetup>;
  combat: ReturnType<typeof useBattleCombat>;
  props: BattleSceneProps;
  showVictory: ReturnType<typeof useBattleOutro>["showVictory"];
  showDefeat: ReturnType<typeof useBattleOutro>["showDefeat"];
};

/** Gravação do replay e os retratos do quadro atual que ela e o rewind leem. */
export function useSceneRecording({
  setup,
  combat,
  props,
  showVictory,
  showDefeat,
}: Params) {
  const {
    player,
    summons,
    npcLevel,
    npcData,
    playerLevel,
    showIntro,
    getReplayDataRef,
  } = setup;
  const {
    npc,
    battle,
    comboCount,
    comboRank,
    comboProgress,
    nextRank,
    controlsDisabled,
    playerProjectile,
    babidiEnergyProjectiles,
    babidiMissileProjectiles,
    babidiBombDrop,
    sphere,
    genkiDamaVisual,
  } = combat;
  const { training, npcType, isAlfa = false, background, audioSrc } = props;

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

  const onReplayFrameRef = useRef<((frame: ReplayFrame) => void) | null>(null);

  const { isRecording, startRecording, stopRecording, getReplayData } =
    useBattleRecording({
      playerRef: playerSnapshotRef,
      npcRef: npcSnapshotRef,
      battleRef: battleSnapshotRef,
      damageNumbersRef: damageNumbersSnapshotRef,
      summonsRef: summonsSnapshotRef,
      petRef: petSnapshotRef,
      comboRef: comboSnapshotRef,
      comboActionRef,
      projectileSourcesRef,
      onFrameRef: onReplayFrameRef,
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

  return {
    playerSnapshotRef,
    npcSnapshotRef,
    battleSnapshotRef,
    npcProjectilesSnapshotRef,
    summonsSnapshotRef,
    startRecording,
    getReplayData,
    isRecording,
    onReplayFrameRef,
  };
}
