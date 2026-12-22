import { useMemo } from "react";

import { SceneBase } from "@/components/Game/Scenes/Base";
import { CAFETERIA_SCENES } from "@/scenes/cafeteria";
import { CAFETERIA_RETURN_KEY } from "@/data/storageKeys";
import { INTERACTION_LABELS } from "@/data/messages";

import { useRandomEncounter } from "@/hooks/scene/randomEncounter/useRandomEncounter";
import { useMahoragaEncounter } from "@/hooks/events/useMahoragaEncounter";
import { useFoodPlateEncounter } from "@/hooks/scene/foodPlateEncounter/useFoodPlateEncounter";

import { CafeteriaOverlays } from "./components/CafeteriaOverlays";
import { buildSceneWithRapariga } from "./sceneWithRapariga";
import { useCafeteriaInteractions } from "./useCafeteriaInteractions";
import { CAFETERIA_ENCOUNTER_OPTIONS } from "./cafeteriaEncounters";

type Props = {
  sceneId: SceneId;
};

export function CafeteriaScene({ sceneId }: Props) {
  const scene = CAFETERIA_SCENES[sceneId];

  // Food plate encounter system
  const foodPlateEncounter = useFoodPlateEncounter();

  const sceneWithRapariga = useMemo(
    () => buildSceneWithRapariga(scene, foodPlateEncounter),
    [scene, foodPlateEncounter],
  );

  const { popup, setPopup, fridge, stove, interactions } =
    useCafeteriaInteractions();

  useRandomEncounter(CAFETERIA_ENCOUNTER_OPTIONS);
  useMahoragaEncounter({ storageKey: CAFETERIA_RETURN_KEY });

  if (!scene) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <>
      <SceneBase
        scene={sceneWithRapariga ?? scene}
        background={scene.background}
        interactions={interactions}
        interactionLabels={{
          "6,4": INTERACTION_LABELS.OPEN,
          "15,4": INTERACTION_LABELS.OPEN,
        }}
        popup={popup}
        setPopup={setPopup}
        cameraTargetOverride={foodPlateEncounter.cameraTarget}
      />

      <CafeteriaOverlays
        popup={popup}
        foodPlateEncounter={foodPlateEncounter}
        fridge={fridge}
        stove={stove}
      />
    </>
  );
}
