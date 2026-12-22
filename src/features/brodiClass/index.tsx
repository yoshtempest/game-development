import { itemPath } from "@/utils/paths";
import { useMemo, useState } from "react";

import { SceneBase } from "@/components/Game/Scenes/Base";
import { BRODICLASS_SCENES } from "@/scenes/brodiclass";

import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useFlags } from "@/contexts/FlagContext";

import { sceneBackgrounds } from "@/data/scene/background";

import { useLibraryPassageCutscene } from "@/hooks/scene/libraryPassage/useLibraryPassageCutscene";

import { LibraryPassageOverlay } from "@/components/Game/Scenes/LibraryPassage";
import Talking from "@/components/Game/Interactions/Talking";
import { createBrodiClass } from "@/interactions/brodiClass";

type Props = {
  sceneId: SceneId;
};

export function BrodiClassScene({ sceneId }: Props) {
  const scene = BRODICLASS_SCENES[sceneId];
  const { addItem } = useInventory();
  const { hasFlag, setFlag } = useFlags();

  const passageCutscene = useLibraryPassageCutscene(sceneId === "one");

  const [popup, setPopup] = useState<string | null>(null);
  const gotGoatMeat = hasFlag("picked_goat_meat");
  const gotChest = hasFlag("picked_legendary_chest");

  // ✅ interações específicas da brodiClass
  const interactions = useMemo(
    () =>
      createBrodiClass({
        addItem,
        setPopup,
        goatMeatDeps: { gotKey: gotGoatMeat, setFlag },
        chestDeps: { gotKey: gotChest, setFlag },
      }),
    [addItem, gotGoatMeat, gotChest, setFlag],
  );

  if (!scene) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <>
      <SceneBase
        scene={scene}
        background={sceneBackgrounds.BrodiClass}
        interactions={interactions}
        itemPickupTiles={[
          {
            x: 10,
            y: 8,
            visible: !gotGoatMeat,
            image: itemPath("goat_meat.webp"),
          },
        ]}
        popup={popup}
        setPopup={setPopup}
      />

      {passageCutscene && <LibraryPassageOverlay cutscene={passageCutscene} />}

      {/* ✅ popup continua fora do SceneBase */}
      {popup && <Talking name="Sistema" message={popup} />}
    </>
  );
}
