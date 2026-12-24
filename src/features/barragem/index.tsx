import { useMemo, useState } from "react";
import { useLocation } from "react-router";

import { useFishing } from "@/hooks/scene/fishing/useFishing";

import Talking from "@/components/Game/Interactions/Talking";
import { BarragemWorld } from "@/components/Game/Scenes/Barragem";
import { SceneBase } from "@/components/Game/Scenes/Base";

import { BARRAGEM_SCENES } from "@/scenes/barragem";
import {
  BARRAGEM_BOCAINA_ROAD,
  BARRAGEM_BUCKET,
  BARRAGEM_DIG_SPOTS,
  BARRAGEM_EXIT,
} from "@/scenes/barragem/one/position";
import { BOCAINA_ROUTE, FOOTBALLCOURT_ROUTES } from "@/scenes/shared/routes";
import { BARRAGEM_WATER_TILES } from "@/maps/barragem";
import { INTERACTION_LABELS } from "@/data/messages";

type Props = {
  sceneId: SceneId;
};

const tileKey = ({ x, y }: { x: number; y: number }) => `${x},${y}`;

const LABELS = Object.fromEntries<string>([
  ...BARRAGEM_WATER_TILES.map(
    (tile) => [tileKey(tile), INTERACTION_LABELS.FISH] as const,
  ),
  ...BARRAGEM_DIG_SPOTS.map(
    (tile) => [tileKey(tile), INTERACTION_LABELS.DIG] as const,
  ),
  [tileKey(BARRAGEM_BUCKET), INTERACTION_LABELS.CHOOSE_BAIT] as const,
]);

export function BarragemScene({ sceneId }: Props) {
  const scene = BARRAGEM_SCENES[sceneId];
  const location = useLocation();
  const [popup, setPopup] = useState<string | null>(null);
  const { bobber, cast, chooseBait, dig } = useFishing(setPopup);

  // Volta para a versão da quadra de onde o jogador saiu.
  const from = (location.state as { from?: string } | null)?.from;
  const exitRoute = from?.startsWith("/footballcourt")
    ? from
    : FOOTBALLCOURT_ROUTES.ONE;

  const sceneWithExit = useMemo(
    () =>
      scene && {
        ...scene,
        tiles: [
          { ...BARRAGEM_EXIT, route: exitRoute },
          { ...BARRAGEM_BOCAINA_ROAD, route: BOCAINA_ROUTE },
        ],
      },
    [scene, exitRoute],
  );

  const interactions = useMemo(
    () =>
      Object.fromEntries<() => void>([
        ...BARRAGEM_WATER_TILES.map(
          (tile) => [tileKey(tile), () => cast(tile)] as const,
        ),
        ...BARRAGEM_DIG_SPOTS.map((tile) => [tileKey(tile), dig] as const),
        [tileKey(BARRAGEM_BUCKET), chooseBait] as const,
      ]),
    [cast, dig, chooseBait],
  );

  if (!sceneWithExit) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <>
      <SceneBase
        scene={sceneWithExit}
        interactions={interactions}
        interactionLabels={LABELS}
        popup={popup}
        setPopup={setPopup}
        renderWorld={(tileSize) => (
          <BarragemWorld tileSize={tileSize} bobber={bobber} />
        )}
      />

      {popup && <Talking name="Sistema" message={popup} />}
    </>
  );
}
