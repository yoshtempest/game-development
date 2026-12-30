import { itemPath, chestPath } from "@/utils/paths";
import { useCallback, useMemo, useState } from "react";

import { SceneBase } from "@/components/Game/Scenes/Base";
import { GuardEncounterOverlay } from "@/components/Game/Scenes/GuardEncounterOverlay";
import { LIBRARY_SCENES } from "@/scenes/library";
import { createLibrary } from "@/interactions/library";

import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useFlags } from "@/contexts/FlagContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";

import { useNavigate, useLocation } from "react-router";

import { sceneBackgrounds } from "@/data/scene/background";
import { LIBRARY_RETURN_KEY } from "@/data/storageKeys";

import { useGuardEncounter } from "@/hooks/scene/guardEncounter/useGuardEncounter";
import { useLibraryPassageCutscene } from "@/hooks/scene/libraryPassage/useLibraryPassageCutscene";
import { useRandomEncounter } from "@/hooks/scene/randomEncounter/useRandomEncounter";

import Talking from "@/components/Game/Interactions/Talking";

type Props = {
  sceneId: SceneId;
};

export function LibraryScene({ sceneId }: Props) {
  const baseScene = LIBRARY_SCENES[sceneId];
  const cutscene = useLibraryPassageCutscene(sceneId === "one");
  const guardEncounter = useGuardEncounter(`/library/${sceneId}`);
  const { applyToScene, handleExit: handleGuardExit } = guardEncounter;
  const navigate = useNavigate();
  const location = useLocation();
  const { addItem } = useInventory();
  const { hasFlag, setFlag } = useFlags();
  const { quests } = useQuests();

  const [popup, setPopup] = useState<string | null>(null);
  const gotPackage = hasFlag("picked_package_01");
  const gotChest = hasFlag("picked_rare_chest");

  const navigateFrom = useCallback(
    (to: string) => {
      void navigate(to, { state: { from: location.pathname } });
    },
    [navigate, location.pathname],
  );

  const isSecretPassage = sceneId === "secret-passage";

  const interactions = useMemo(
    () =>
      isSecretPassage
        ? undefined
        : createLibrary({
            addItem,
            setPopup,
            quests,
            navigate: navigateFrom,
            packageDeps: { gotKey: gotPackage, setFlag },
            chestDeps: { gotKey: gotChest, setFlag },
          }),
    [
      isSecretPassage,
      addItem,
      gotPackage,
      gotChest,
      quests,
      navigateFrom,
      setPopup,
      setFlag,
    ],
  );

  useRandomEncounter({
    storageKey: LIBRARY_RETURN_KEY,
    blockedTiles: [
      { x: 4, y: 3 },
      { x: 4, y: 2 },
      { x: 14, y: 2 },
      { x: 14, y: 3 },
      { x: 8, y: 10 },
      { x: 8, y: 2 },
      { x: 8, y: 3 },
    ],
    encounters: [
      { route: "/battle/hungry", weight: 361 },
      { route: "/battle/vandinhafragment", weight: 19 },
    ],
    npcLevelRange: sceneId === "secret-passage" ? [8, 12] : [1, 4],
    alfaChance: 0.005,
    locationId: "library",
  });

  // Mesmo `id`: a cena não remonta quando a cutscene começa ou termina.
  const sceneWithCutscene = useMemo(
    () => (cutscene && baseScene ? { ...baseScene, npcs: cutscene.npcs } : baseScene),
    [cutscene, baseScene],
  );
  const scene = useMemo(
    () => applyToScene(sceneWithCutscene),
    [applyToScene, sceneWithCutscene],
  );

  const handleExit = useCallback(
    ({ player }: { player: { gridX: number; gridY: number } }) =>
      handleGuardExit(player),
    [handleGuardExit],
  );

  if (!scene) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <>
      <SceneBase
        scene={scene}
        audioOverride={guardEncounter.audioOverride}
        background={
          cutscene?.open
            ? sceneBackgrounds.LibraryPassageOpened
            : scene.background
        }
        cameraTargetOverride={cutscene?.camera}
        interactions={interactions}
        handleExit={handleExit}
        itemPickupTiles={
          isSecretPassage
            ? undefined
            : [
                {
                  x: 15,
                  y: 9,
                  visible: !gotPackage,
                  image: itemPath("package_01.webp"),
                },
                {
                  x: 3,
                  y: 5,
                  visible: !gotChest,
                  image: chestPath("rare.webp"),
                },
              ]
        }
        popup={popup}
        setPopup={setPopup}
      />

      {cutscene?.line && (
        <Talking
          name={cutscene.line.name}
          message={cutscene.line.message}
          src={cutscene.line.src}
          onNext={cutscene.next}
        />
      )}

      <GuardEncounterOverlay encounter={guardEncounter} />

      {popup && <Talking name="Sistema" message={popup} />}
    </>
  );
}
