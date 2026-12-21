import { pcsRoomThree } from "@/maps/pcRoom/three";
import { MUSICS } from "@/scenes/shared/music";
import { getPcRoomThreeDialogue } from "./dialogue";
import { pcRoomThreeNpcs } from "./npcs";
import { getPcRoomThreeInitialPosition } from "./position";
import { pcRoomThreeEvents } from "./events";

export const threeScene: SceneConfig = {
  id: "three",
  dialogueData: getPcRoomThreeDialogue,
  map: pcsRoomThree,
  scaleFix: 2,
  autoStartDialogue: true,
  events: pcRoomThreeEvents,
  audio: { src: MUSICS.monkeyCircle },
  npcs: pcRoomThreeNpcs,
  initialPosition: getPcRoomThreeInitialPosition,
};
