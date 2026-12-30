import { MAP_GRID_COLS, MAP_GRID_ROWS } from "@/data/grid";
import { NEW_PLACES, type NewPlace } from "@/data/scene/newPlaces";
import { MUSICS } from "@/scenes/shared/music";

export const NEW_PLACE_EXIT = { x: 8, y: 11 } as const;

/** Onde ficam as passagens para dentro do lugar, na ordem da tabela. */
const DOOR_SPOTS = [
  { x: 2, y: 3 },
  { x: 5, y: 3 },
  { x: 8, y: 3 },
  { x: 11, y: 3 },
  { x: 14, y: 3 },
  { x: 2, y: 7 },
  { x: 5, y: 7 },
  { x: 11, y: 7 },
  { x: 14, y: 7 },
  { x: 14, y: 11 },
  { x: 2, y: 11 },
] as const;

export type NewPlaceDoor = { x: number; y: number; place: NewPlace };

export function getNewPlaceDoors(path: string): NewPlaceDoor[] {
  return NEW_PLACES.filter(({ parent, hasNoDoor }) => parent === path && !hasNoDoor).flatMap(
    (place, index) => {
      const spot = DOOR_SPOTS[index];
      return spot ? [{ ...spot, place }] : [];
    },
  );
}

/** Chão livre até a borda da tela: nenhum lugar novo tem parede ainda. */
const openMap = Array.from({ length: MAP_GRID_ROWS }, () =>
  Array.from({ length: MAP_GRID_COLS }, () => 0),
);

/** Tile parado na frente do jogador: NPC, móvel, tudo que não se atravessa. */
export type SolidTile = { x: number; y: number };

export function createNewPlaceScene(
  place: NewPlace,
  exitRoute: string,
  solids: readonly SolidTile[] = [],
  spawn: ExplorePosition = { x: 8, y: 9, direction: "up" },
): SceneConfig {
  const blocked = new Set(solids.map(({ x, y }) => `${x},${y}`));
  return {
    id: "one",
    map: blocked.size
      ? openMap.map((row, y) =>
          row.map((tile, x) => (blocked.has(`${x},${y}`) ? 1 : tile)),
        )
      : openMap,
    scaleFix: 1.4,
    audio: { src: place.audioSrc ?? MUSICS.default },
    initialPosition: spawn,
    hideMiniMap: true,
    tiles: [
      { ...NEW_PLACE_EXIT, route: exitRoute },
      ...getNewPlaceDoors(place.path).map((door) => ({
        x: door.x,
        y: door.y,
        route: door.place.path,
      })),
    ],
  };
}
