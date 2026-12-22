import { useCallback, useEffect, useState } from "react";

import { useFlags } from "@/contexts/FlagContext";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { libraryPassageDialogue } from "@/data/dialogues/library/passageCutscene";
import {
  LIBRARY_PASSAGE_CAMERA,
  LIBRARY_PASSAGE_STEPS,
} from "@/data/scene/libraryPassage";
import { hasQuest } from "@/scenes/shared/helpers";
import type { LibraryPassageCutscene } from "./types";

/**
 * Cutscene da biblioteca (#753): com a missão "save_ematron" em mãos, o jogador
 * vê Neimito abrindo as estantes e entrando com Ematron na passagem.
 *
 * `enabled` diz se a tela atual exibe a cutscene: a Brodiclass, assim que a
 * missão é entregue (#837), e a própria biblioteca, para quem já tinha a missão
 * em um save anterior.
 *
 * Roda uma vez por save. A flag só é gravada no fim, então sair no meio faz a
 * cena tocar de novo; quem já derrotou o Neimito não a vê, porque a história já
 * passou desse ponto.
 */
export function useLibraryPassageCutscene(
  enabled: boolean,
): LibraryPassageCutscene | null {
  const { quests } = useQuests();
  const { hasFlag, setFlag } = useFlags();
  const { pushControls } = useGameControls();
  const [stepIndex, setStepIndex] = useState(0);

  const active =
    enabled &&
    hasQuest(quests, "save_ematron") &&
    !hasFlag("library_passage_seen") &&
    !hasFlag("neimito");
  const step = active ? LIBRARY_PASSAGE_STEPS[stepIndex] : undefined;
  const durationMs = step?.durationMs ?? null;

  const next = useCallback(() => {
    if (stepIndex >= LIBRARY_PASSAGE_STEPS.length - 1) {
      setFlag("library_passage_seen");
      return;
    }
    setStepIndex(stepIndex + 1);
  }, [setFlag, stepIndex]);

  useEffect(() => {
    if (durationMs === null) return;
    const timer = setTimeout(next, durationMs);
    return () => clearTimeout(timer);
  }, [durationMs, next]);

  // O jogador só assiste: sem isto ele andaria (e sortearia batalha) no meio.
  // Durante a fala quem segura os controles é o próprio `Talking`; uma camada
  // aqui ficaria por cima dele e engoliria o confirmar, travando a cena.
  const autoStep = durationMs !== null;
  useEffect(() => {
    if (!autoStep) return;
    return pushControls({
      onUp: () => true,
      onDown: () => true,
      onLeft: () => true,
      onRight: () => true,
      onConfirm: () => true,
      onCancel: () => true,
      blockGlobalOpen: true,
    });
  }, [autoStep, pushControls]);

  if (!step) return null;
  return {
    npcs: step.npcs,
    open: step.open,
    camera: LIBRARY_PASSAGE_CAMERA,
    line: durationMs === null ? (libraryPassageDialogue[0] ?? null) : null,
    next,
  };
}
