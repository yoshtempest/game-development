import { SceneBase } from "@/components/Game/Scenes/Base";
import { SummonedPortal } from "@/components/Game/Scenes/SummonedPortal";
import { FOOTBALLCOURT_SCENES } from "@/scenes/footballCourt";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { sceneBackgrounds } from "@/data/scene/background";
import { useFootballCourtDogs } from "@/hooks/scene/footballCourtDogs/useFootballCourtDogs";
import { useDoofusRick } from "@/hooks/scene/doofusRick/useDoofusRick";
import { DOOFUS_RICK_SPOTS } from "@/data/scene/doofusRickSpots";
import { useMemo } from "react";

type Props = {
  sceneId: SceneId;
};

export function FootballCourtScene({ sceneId }: Props) {
  const scene = FOOTBALLCOURT_SCENES[sceneId];

  const { addItem, removeItem, hasItem } = useInventory();
  const { quests } = useQuests();

  const hasQuest = (id: string) => quests.some((q) => q.id === id);

  const { dogNpcs } = useFootballCourtDogs();

  const sceneWithDogs = useMemo(
    () =>
      scene && {
        ...scene,
        npcs: [
          ...(scene.npcs ?? []),
          ...(scene.id === "one" ? dogNpcs : []),
        ],
      },
    [scene, dogNpcs],
  );

  // Recebe a cena com os cachorros: o portal não abre em cima deles.
  const { doofusRickNpc, portal, portalCutscene } = useDoofusRick(
    DOOFUS_RICK_SPOTS.footballCourt,
    sceneWithDogs,
  );

  const sceneWithRick = useMemo(
    () =>
      sceneWithDogs && {
        ...sceneWithDogs,
        npcs: [
          ...sceneWithDogs.npcs,
          ...(doofusRickNpc ? [doofusRickNpc] : []),
        ],
      },
    [sceneWithDogs, doofusRickNpc],
  );

  if (!scene) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <SceneBase
      scene={sceneWithRick ?? scene}
      background={sceneBackgrounds.FootballCourt}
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
  );
}
