import { useMemo, useRef, useState } from "react";

import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useProfessionProgress } from "@/contexts/Progress/ProfessionProgressContext";
import { useProfessionBadge } from "@/contexts/Navbar/ProfessionBadgeContext";

import { useDoofusRick } from "@/hooks/scene/doofusRick/useDoofusRick";
import {
  useHasToolEquipped,
  useEquippedWeaponId,
} from "@/hooks/interaction/useHasToolEquipped";

import { SceneBase } from "@/components/Game/Scenes/Base";
import { SummonedPortal } from "@/components/Game/Scenes/SummonedPortal";
import Talking from "@/components/Game/Interactions/Talking";

import { JOMASIO_ENTRANCE_SCENES } from "@/scenes/jomasioEntrance";
import { sceneBackgrounds } from "@/data/scene/background";
import { DOOFUS_RICK_SPOTS } from "@/data/scene/doofusRickSpots";
import { INTERACTION_LABELS } from "@/data/messages";
import {
  CROP_LABELS,
  ROCK_LABELS,
  ROCK_TILES,
  buildGatherInteractions,
  type MineRockDeps,
} from "./interactions";

type Props = {
  sceneId: SceneId;
};

export function JomasioEntranceScene({ sceneId }: Props) {
  const scene = JOMASIO_ENTRANCE_SCENES[sceneId];

  const { addItem, removeItem, hasItem } = useInventory();
  const { quests } = useQuests();
  const { player } = usePlayer();
  const { getProficiency, addProficiencyXP } = useProfessionProgress();
  const hasToolEquipped = useHasToolEquipped();
  const equippedWeaponId = useEquippedWeaponId();
  const { showProfessionBadge } = useProfessionBadge();

  const { doofusRickNpc, portal, portalCutscene } = useDoofusRick(
    DOOFUS_RICK_SPOTS.jomasioEntrance,
    scene,
  );

  const sceneWithRicks = useMemo(
    () =>
      scene?.id === "one"
        ? {
            ...scene,
            npcs: [
              ...(scene.npcs ?? []),
              ...(doofusRickNpc ? [doofusRickNpc] : []),
            ],
          }
        : scene,
    [scene, doofusRickNpc],
  );

  const [popup, setPopup] = useState<string | null>(null);
  const lastMineTimeRef = useRef(0);
  const lastHarvestTimeRef = useRef(0);

  const hasQuest = (id: string) => quests.some((q) => q.id === id);

  const interactions = useMemo(() => {
    const gatherDeps: MineRockDeps = {
      setPopup,
      addItem,
      hasToolEquipped,
      character: player.character,
      getProficiency,
      addProficiencyXP,
      equippedWeaponId,
      showProfessionBadge,
    };

    return buildGatherInteractions(
      gatherDeps,
      lastMineTimeRef,
      lastHarvestTimeRef,
    );
  }, [
    setPopup,
    addItem,
    hasToolEquipped,
    player.character,
    getProficiency,
    addProficiencyXP,
    equippedWeaponId,
    showProfessionBadge,
  ]);

  if (!sceneWithRicks) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <>
      <SceneBase
        scene={sceneWithRicks}
        background={sceneBackgrounds.JomasioEntrance}
        interactions={interactions}
        interactionLabels={{
          ...ROCK_LABELS,
          ...CROP_LABELS,
          "5,7": INTERACTION_LABELS.CHOP,
        }}
        itemPickupTiles={ROCK_TILES}
        popup={popup}
        setPopup={setPopup}
        portalCutscene={portalCutscene}
        renderWorld={(tileSize) =>
          portal && <SummonedPortal {...portal} tileSize={tileSize} />
        }
        onFinishExtra={() => ({
          addItem,
          removeItem,
          hasItem,
          hasQuest,
        })}
      />

      {popup && <Talking name="Sistema" message={popup} />}
    </>
  );
}
