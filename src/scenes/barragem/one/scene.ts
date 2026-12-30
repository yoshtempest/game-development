import { barragem } from "@/maps/barragem";
import { MUSICS } from "@/scenes/shared/music";
import {
  BARRAGEM_BUCKET,
  BARRAGEM_DIG_SPOTS,
  barragemInitialPosition,
} from "./position";

const SOLID = new Set(
  [BARRAGEM_BUCKET, ...BARRAGEM_DIG_SPOTS].map(({ x, y }) => `${x},${y}`),
);

export const oneScene: SceneConfig = {
  id: "one",
  map: barragem.map((row, y) =>
    row.map((tile, x) => (SOLID.has(`${x},${y}`) ? 1 : tile)),
  ),
  scaleFix: 1.4,
  audio: { src: MUSICS.pelicanTown },
  initialPosition: barragemInitialPosition,
};
