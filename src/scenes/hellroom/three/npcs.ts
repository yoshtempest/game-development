import { npcPath } from "@/utils/paths";

import { createNpc } from "@/scenes/shared/factories";

export const hellroomThreeNpcs = [
  createNpc(npcPath("/reincardion/right.webp"), 10, 5),
  createNpc(npcPath("/maugrelo/right.webp"), 9, 6),
  createNpc(npcPath("/kidBengala/right.webp"), 9, 7),
];
