import { createDoorTile } from "@/scenes/shared/factories";
import { BARRAGEM_TRAIL } from "@/scenes/footballCourt/trail";
import { BARRAGEM_ROUTES, LIBRARY_ROUTES } from "@/scenes/shared/routes";

export const footballCourtOneTiles = [
  createDoorTile(8, 11, LIBRARY_ROUTES.THREE),
  createDoorTile(BARRAGEM_TRAIL.x, BARRAGEM_TRAIL.y, BARRAGEM_ROUTES.ONE),
];
