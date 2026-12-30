import { footballCourtTwo } from "@/maps/footballCourt/two";
import { MUSICS } from "@/scenes/shared/music";
import { getCantinaTwoInitialPosition } from "./position";
import { footballCourtPlates } from "../trail";
import { footballCourtTwoTiles } from "./tiles";

export const twoScene: SceneConfig = {
  id: "two",
  map: footballCourtTwo,
  audio: { src: MUSICS.inazumaEleven },
  initialPosition: getCantinaTwoInitialPosition,
  tiles: footballCourtTwoTiles,
  scaleFix: 1.5,
  plates: footballCourtPlates,
};
