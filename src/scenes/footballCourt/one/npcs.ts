import { playerPath, npcPath } from "@/utils/paths";

import { createNpc } from "@/scenes/shared/factories";

export const footballCourtOneNpcs = [
  createNpc(npcPath("/neimito/right.webp"), 9, 4),
  createNpc(playerPath("/ematron/movement/left.webp"), 10, 4),
];
