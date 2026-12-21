import { MapOverlay } from "@/components/Game/Map/Menu";
import { MiniMap } from "@/components/Game/Map/MiniMap";

type Props = {
  scene: SceneConfig;
  player: Player;
  currentRoute: string;
  showMiniMap: boolean;
};

/** MiniMapa e overlay do mapa da cena de exploração. */
export function SceneBaseOverlays({
  scene,
  player,
  currentRoute,
  showMiniMap,
}: Props) {
  return (
    <>
      {showMiniMap && (
        <MiniMap
          map={scene.map}
          tiles={scene.tiles}
          npcs={scene.npcs}
          player={player}
        />
      )}

      {player.mode === "map" && (
        <MapOverlay currentRoute={currentRoute} character={player.character} />
      )}
    </>
  );
}
