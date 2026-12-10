import { playerPath, npcPath } from "@/utils/paths";

import { createNpc } from "@/scenes/shared/factories";

export const pcRoomSevenNpcs = [
  createNpc(npcPath("/hungryKing/default.webp"), 9, 2),
  createNpc(npcPath("/hungryDog/default.webp"), 10, 3),
  createNpc(npcPath("/hungryDeath/right.webp"), 8, 3),
  createNpc(playerPath("/samurion/movement/up.webp"), 9, 3),
];
