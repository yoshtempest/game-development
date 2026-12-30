import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { SceneBase } from "@/components/Game/Scenes/Base";
import { GuardEncounterOverlay } from "@/components/Game/Scenes/GuardEncounterOverlay";
import { HALL_SCENES } from "@/scenes/hall";
import { PandemonyPuzzle } from "@/components/Game/Map/PandemonyPuzzle";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { useGuardEncounter } from "@/hooks/scene/guardEncounter/useGuardEncounter";
import Talking from "@/components/Game/Interactions/Talking";
import { BLOCKED_MESSAGES } from "@/data/messages";

type Props = {
  sceneId: SceneId;
};

export function HallScene({ sceneId }: Props) {
  const baseScene = HALL_SCENES[sceneId];
  const [popup, setPopup] = useState<string | null>(null);
  const [showPuzzle, setShowPuzzle] = useState(false);
  const navigate = useNavigate();

  const { addItem, removeItem, hasItem } = useInventory();
  const { quests } = useQuests();
  const guardEncounter = useGuardEncounter(`/hall/${sceneId}`);
  const { applyToScene, handleExit: handleGuardExit } = guardEncounter;

  const hasQuest = (id: string) => quests.some((q) => q.id === id);

  const scene = useMemo(
    () => applyToScene(baseScene),
    [applyToScene, baseScene],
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
