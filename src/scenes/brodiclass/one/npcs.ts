import { npcPath, playerPath } from "@/utils/paths";

import { createNpc } from "@/scenes/shared/factories";

export const brodiClassOneNpcs = [
  createNpc(npcPath("/marshadow/movement/up.webp"), 14, 8, 1.4),
  createNpc(npcPath("/drika/movement/down.webp"), 14, 6, 1.4),
  createNpc(playerPath("/laricell/movement/down.webp"), 15, 6, 1.4),
];
