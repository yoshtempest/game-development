import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { SceneBase } from "@/components/Game/Scenes/Base";
import { GuardEncounterOverlay } from "@/components/Game/Scenes/GuardEncounterOverlay";
import { HALL_SCENES } from "@/scenes/hall";
import { PandemonyPuzzle } from "@/components/Game/Map/PandemonyPuzzle";
import { useFlags } from "@/contexts/FlagContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { useGuardEncounter } from "@/hooks/scene/guardEncounter/useGuardEncounter";
import Talking from "@/components/Game/Interactions/Talking";
import { BLOCKED_MESSAGES } from "@/data/messages";
import { QUESTS } from "@/data/quests";
import {
  mauraoAskRemedyDialogue,
  mauraoDeliverRemedyDialogue,
  mauraoNormalDialogue,
  mauraoWaitingRemedyDialogue,
} from "@/data/dialogues/hall/pandemony/remedy";
import { npcPath } from "@/utils/paths";
import type { DialogueSystem } from "@/utils/types/sceneHooks";

type Props = {
  sceneId: SceneId;
};

export function HallScene({ sceneId }: Props) {
  const baseScene = HALL_SCENES[sceneId];
  const [popup, setPopup] = useState<string | null>(null);
  const [showPuzzle, setShowPuzzle] = useState(false);
  const navigate = useNavigate();

  const { hasFlag, setFlag } = useFlags();
  const { addItem, removeItem, hasItem, giveItem } = useInventory();
  const { quests, addQuest, updateProgress } = useQuests();
  const guardEncounter = useGuardEncounter(`/hall/${sceneId}`);
  const { applyToScene, handleExit: handleGuardExit } = guardEncounter;

  const hasQuest = useCallback(
    (id: string) => quests.some((q) => q.id === id),
    [quests],
  );

  // Visual "normal/" da Maurão só entra depois que o jogador sai da sala e volta (#928).
  const isMauraoCured = hasFlag("maurao_cured");
  const [mauraoNormalVisible, setMauraoNormalVisible] = useState(
    () => sceneId === "pandemony" && isMauraoCured,
  );
  useEffect(() => {
    setMauraoNormalVisible(sceneId === "pandemony" && isMauraoCured);
    // Só reavalia ao entrar/sair da cena (`sceneId`), não no meio da sala.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneId]);

  const mauraoDefeated = hasFlag("maurao");
  const hasRemedyQuest = hasQuest("maurao_remedy");
  const hasRemedyItem = hasItem("manim_remedy");

  const sceneWithMaurao = useMemo(() => {
    if (!baseScene || sceneId !== "pandemony" || !mauraoDefeated) {
      return baseScene;
    }
    return {
      ...baseScene,
      npcs: (baseScene.npcs ?? []).map((npc) => ({
        ...npc,
        src: mauraoNormalVisible
          ? npcPath("/maurao/normal/default.webp")
          : npc.src,
        interaction: (dialogueSystem: DialogueSystem) => {
          if (mauraoNormalVisible) {
            dialogueSystem.start(mauraoNormalDialogue);
            return;
          }
          if (isMauraoCured) {
            dialogueSystem.start(mauraoDeliverRemedyDialogue);
            return;
          }
          if (hasRemedyItem) {
            dialogueSystem.start(mauraoDeliverRemedyDialogue, () => {
              giveItem("manim_remedy", "Maurão");
              setFlag("maurao_cured");
              if (hasRemedyQuest) updateProgress("maurao_remedy", 1);
            });
            return;
          }
          if (hasRemedyQuest) {
            dialogueSystem.start(mauraoWaitingRemedyDialogue);
            return;
          }
          dialogueSystem.start(mauraoAskRemedyDialogue, () => {
            addQuest(QUESTS.maurao_remedy);
          });
        },
      })),
    };
  }, [
    baseScene,
    sceneId,
    mauraoDefeated,
    mauraoNormalVisible,
    isMauraoCured,
    hasRemedyItem,
    hasRemedyQuest,
    giveItem,
    setFlag,
    updateProgress,
    addQuest,
  ]);

  const scene = useMemo(
    () => applyToScene(sceneWithMaurao),
    [applyToScene, sceneWithMaurao],
  );

  const handleExit = useCallback(
    ({ player }: { player: { gridX: number; gridY: number } }) => {
      if (handleGuardExit(player)) {
        return true;
      }

      if (sceneId === "hell" && player.gridX === 8 && player.gridY === 3) {
        const hasPandemony = quests.some((q) => q.id === "go_to_pandemony");
        if (hasPandemony) {
          setShowPuzzle(true);
        } else {
          setPopup(BLOCKED_MESSAGES.LOCKED_DOOR);
        }
        return true;
      }
      return false;
    },
    [handleGuardExit, quests, sceneId],
  );

  function handlePuzzleSolved() {
    setShowPuzzle(false);
    void navigate("/hall/pandemony");
  }

  function handlePuzzleClose() {
    setShowPuzzle(false);
  }

  if (!scene) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <>
      <SceneBase
        scene={scene}
        audioOverride={guardEncounter.audioOverride}
        background={scene.background}
        popup={popup}
        setPopup={setPopup}
        handleExit={handleExit}
        onFinishExtra={() => ({
          addItem,
          removeItem,
          hasItem,
          hasQuest,
        })}
      />

      {popup && <Talking name="Sistema" message={popup} />}

      <GuardEncounterOverlay encounter={guardEncounter} />

      <PandemonyPuzzle
        isOpen={showPuzzle}
        onSolved={handlePuzzleSolved}
        onClose={handlePuzzleClose}
      />
    </>
  );
}
