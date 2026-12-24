import { SceneBase } from "@/components/Game/Scenes/Base";
import { FOOTBALLCOURT_SCENES } from "@/scenes/footballCourt";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { sceneBackgrounds } from "@/data/scene/background";
import { useFootballCourtDogs } from "@/hooks/scene/footballCourtDogs/useFootballCourtDogs";
import { useDoofusRick } from "@/hooks/scene/doofusRick/useDoofusRick";
import { useMemo } from "react";

/**
 * A entrada do colégio sai do mapa depois do capítulo 1; aqui o Doofus Rick
 * continua ao alcance de quem volta mais forte para os outros portais.
 */
const DOOFUS_RICK_SPOTS = [
  { gridX: 2, gridY: 8 },
  { gridX: 14, gridY: 9 },
  { gridX: 13, gridY: 3 },
] as const;

type Props = {
  sceneId: SceneId;
};

export function FootballCourtScene({ sceneId }: Props) {
  const scene = FOOTBALLCOURT_SCENES[sceneId];

  const { addItem, removeItem, hasItem } = useInventory();
  const { quests } = useQuests();

  const hasQuest = (id: string) => quests.some((q) => q.id === id);

  const { dogNpcs } = useFootballCourtDogs();
  const { doofusRickNpc } = useDoofusRick(DOOFUS_RICK_SPOTS);

  const sceneWithDogs = useMemo(
    () =>
      scene && {
        ...scene,
        npcs: [
          ...(scene.npcs ?? []),
          ...(scene.id === "one" ? dogNpcs : []),
          ...(doofusRickNpc ? [doofusRickNpc] : []),
        ],
      },
    [scene, dogNpcs, doofusRickNpc],
  );

  if (!scene) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <SceneBase
      scene={sceneWithDogs ?? scene}
      background={sceneBackgrounds.FootballCourt}
      onFinishExtra={() => ({
        addItem,
        removeItem,
        hasItem,
        hasQuest,
      })}
    />
  );
}
