import { portalRoom } from "@/maps/portalRoom";
import { MUSICS } from "@/scenes/shared/music";
import { PORTAL_WORLDS } from "@/data/scene/portalWorlds";
import { portalRoomInitialPosition } from "./position";

/** Portal ocupa o tile: o jogador para na frente e escolhe entrar. */
function blockPortals(map: number[][]): number[][] {
  return map.map((row, y) =>
    row.map((tile, x) =>
      PORTAL_WORLDS.some((world) => world.gridX === x && world.gridY === y)
        ? 1
        : tile,
    ),
  );
}

export const oneScene: SceneConfig = {
  id: "one",
  map: blockPortals(portalRoom),
  scaleFix: 1.4,
  audio: { src: MUSICS.zoraDomain },
  initialPosition: portalRoomInitialPosition,
  hideMiniMap: true,
};
