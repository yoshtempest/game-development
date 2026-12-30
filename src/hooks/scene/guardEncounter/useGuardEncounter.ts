import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";

import { useFlags } from "@/contexts/FlagContext";
import { useGameControls } from "@/contexts/GameControlsContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";
import {
  GUARD_CHOICE_OPTIONS,
  GUARD_CHOICE_PROMPT,
} from "@/data/dialogues/guards";
import {
  getGuardForScene,
  type GuardConfig,
  type GuardId,
} from "@/data/scene/guards";
import { backgroundAudioPath } from "@/utils/paths";
import { applyGuardToScene } from "./applyGuardToScene";

type WarningState = {
  guardId: GuardId;
  phase: "warning" | "choice";
  lineIndex: number;
  triggeredByDoor: boolean;
};

type DefeatedState = {
  guardId: GuardId;
  stage: "talk" | "leaving";
  lineIndex: number;
  step: number;
};

export type GuardEncounterResult = {
  guard: GuardConfig | undefined;
  /** Cena com o NPC do vigia atualizado (parado, indo embora ou removido). */
  applyToScene: (scene: SceneConfig | undefined) => SceneConfig | undefined;
  /** Intercepta o tile da porta guardada antes do `useExitTile` navegar. */
  handleExit: (player: { gridX: number; gridY: number }) => boolean;
  /** Fala atualmente aberta no `Talking` (aviso ou despedida pós-vitória). */
  activeLine: Dialogue | null;
  onNextLine: () => void;
  /** ChoiceBox aberta logo após o aviso do vigia. */
  choice: {
    prompt: string;
    options: readonly string[];
    onSelect: (index: number) => void;
  } | null;
  /** Trilha tensa enquanto o vigia aborda o jogador antes da escolha. */
  audioOverride: AudioConfig | undefined;
};

/**
 * Conduz a interação completa com os vigias que guardam portas:
 * 1. Ao tentar passar pela porta (ou falar com o vigia), ele avisa que não é
 *    permitido e abre a `ChoiceBox` para lutar ou ir embora.
 * 2. Após derrotar o vigia, ao retornar para a cena ele faz a fala final e
 *    sai andando para fora da visão do jogador (estilo Juan Derson).
 */
export function useGuardEncounter(sceneRoute: string): GuardEncounterResult {
  const guard = getGuardForScene(sceneRoute);
  const location = useLocation();
  const { hasFlag, setFlag } = useFlags();
  const { setPosition } = usePlayer();
  const { pushControls } = useGameControls();
  const { navigateWithFade } = useTransitionCtx();

  const [warningState, setWarningState] = useState<WarningState | null>(null);
  const [defeatedState, setDefeatedState] = useState<DefeatedState | null>(
    null,
  );

  const isDefeated = guard ? hasFlag(guard.defeatedFlag) : false;
  const hasLeft = guard ? hasFlag(guard.leftFlag) : false;
  const needsDefeatedSequence = Boolean(guard && isDefeated && !hasLeft);

  const activeWarning =
    guard && warningState?.guardId === guard.id ? warningState : null;

  const activeDefeated = useMemo<DefeatedState | null>(() => {
    if (!guard || !needsDefeatedSequence) return null;
    return defeatedState?.guardId === guard.id
      ? defeatedState
      : { guardId: guard.id, stage: "talk", lineIndex: 0, step: 0 };
  }, [guard, needsDefeatedSequence, defeatedState]);

  const isLeaving = activeDefeated?.stage === "leaving";
  const exitStep = activeDefeated?.step ?? 0;

  // Avança os passos da caminhada de saída (estilo `useJandersonExit`).
  useEffect(() => {
    if (!guard || !isLeaving) return;

    const currentPose = guard.exitRoute[exitStep];
    if (!currentPose) {
      setFlag(guard.leftFlag);
      return;
    }

    const isLastStep = exitStep >= guard.exitRoute.length - 1;
    const timer = setTimeout(() => {
      if (isLastStep) {
        setFlag(guard.leftFlag);
        setDefeatedState(null);
      } else {
        setDefeatedState({
          guardId: guard.id,
          stage: "leaving",
          lineIndex: 0,
          step: exitStep + 1,
        });
      }
    }, currentPose.ms);

    return () => clearTimeout(timer);
  }, [guard, isLeaving, exitStep, setFlag]);

  // Trava os controles enquanto o vigia caminha saindo da cena.
  useEffect(() => {
    if (!isLeaving) return;
    return pushControls({
      onUp: () => true,
      onDown: () => true,
      onLeft: () => true,
      onRight: () => true,
      onConfirm: () => true,
      onCancel: () => true,
      blockGlobalOpen: true,
    });
  }, [isLeaving, pushControls]);

  const startWarning = useCallback(
    (triggeredByDoor: boolean) => {
      if (!guard || isDefeated || hasLeft) return;
      setWarningState({
        guardId: guard.id,
        phase: "warning",
        lineIndex: 0,
        triggeredByDoor,
      });
    },
    [guard, isDefeated, hasLeft],
  );

  const handleExit = useCallback(
    (player: { gridX: number; gridY: number }) => {
      if (!guard || hasLeft) return false;
      const onGuardDoor = guard.doorTiles.some(
        (tile) => tile.x === player.gridX && tile.y === player.gridY,
      );
      if (!onGuardDoor) return false;

      if (!isDefeated) {
        startWarning(true);
      }
      return true;
    },
    [guard, hasLeft, isDefeated, startWarning],
  );

  const onNextLine = useCallback(() => {
    if (!guard) return;

    if (activeDefeated?.stage === "talk") {
      const nextIndex = activeDefeated.lineIndex + 1;
      if (nextIndex < guard.defeatedDialogue.length) {
        setDefeatedState({ ...activeDefeated, lineIndex: nextIndex });
      } else {
        setDefeatedState({
          guardId: guard.id,
          stage: "leaving",
          lineIndex: 0,
          step: 0,
        });
      }
      return;
    }

    if (activeWarning?.phase === "warning") {
      const nextIndex = activeWarning.lineIndex + 1;
      if (nextIndex < guard.warningDialogue.length) {
        setWarningState({ ...activeWarning, lineIndex: nextIndex });
      } else {
        setWarningState({ ...activeWarning, phase: "choice" });
      }
    }
  }, [guard, activeDefeated, activeWarning]);

  const onSelectChoice = useCallback(
    (index: number) => {
      if (!guard || !activeWarning) return;
      const shouldRetreat = activeWarning.triggeredByDoor;
      setWarningState(null);

      if (index === 0) {
        navigateWithFade(guard.battleRoute, {
          state: { from: location.pathname },
        });
        return;
      }

      if (shouldRetreat) {
        setPosition(
          guard.retreatPosition.x,
          guard.retreatPosition.y,
          guard.retreatPosition.direction,
        );
      }
    },
    [guard, activeWarning, navigateWithFade, location.pathname, setPosition],
  );

  const leavingPose =
    guard && isLeaving ? (guard.exitRoute[exitStep] ?? null) : null;

  const onTalk = useMemo(
    () => (guard && !isDefeated && !hasLeft ? () => startWarning(false) : undefined),
    [guard, isDefeated, hasLeft, startWarning],
  );

  const applyToScene = useCallback(
    (scene: SceneConfig | undefined) =>
      applyGuardToScene(scene, guard, {
        hasLeft,
        leavingPose,
        onTalk,
      }),
    [guard, hasLeft, leavingPose, onTalk],
  );

  const activeLine: Dialogue | null = (() => {
    if (!guard) return null;
    if (activeDefeated?.stage === "talk") {
      return guard.defeatedDialogue[activeDefeated.lineIndex] ?? null;
    }
    if (activeWarning?.phase === "warning") {
      return guard.warningDialogue[activeWarning.lineIndex] ?? null;
    }
    return null;
  })();

  const choice = useMemo(
    () =>
      activeWarning?.phase === "choice"
        ? {
            prompt: GUARD_CHOICE_PROMPT,
            options: GUARD_CHOICE_OPTIONS,
            onSelect: onSelectChoice,
          }
        : null,
    [activeWarning?.phase, onSelectChoice],
  );

  const audioOverride = useMemo<AudioConfig | undefined>(
    () =>
      activeWarning
        ? { src: backgroundAudioPath("battle/whenTalkingPreBattle.m4a") }
        : undefined,
    [activeWarning],
  );

  return {
    guard,
    applyToScene,
    handleExit,
    activeLine,
    onNextLine,
    choice,
    audioOverride,
  };
}
