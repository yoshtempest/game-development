import { professorRoom } from "@/maps/professorRoom/one";
import { sceneBackgrounds } from "@/data/scene/background";
import { MUSICS } from "@/scenes/shared/music";
import { getProfessorRoomOneInitialPosition } from "./position";
import { professorRoomOneNpcs } from "./npcs";
import { professorRoomOneTiles } from "./tiles";

export const oneScene: SceneConfig = {
  id: "one",
  background: sceneBackgrounds.ProfessorsRoom,
  map: professorRoom,
  scaleFix: 2,
  npcs: professorRoomOneNpcs,
  audio: { src: MUSICS.beneathTheMask },
  initialPosition: getProfessorRoomOneInitialPosition,
  tiles: professorRoomOneTiles,
};
