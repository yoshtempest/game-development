import { npcPath } from "@/utils/paths";

import { createNpc } from "@/scenes/shared/factories";

export const centerTwoNpcs = [
  createNpc(npcPath("/planetarySisters/mary.webp"), 8.5, 1),
  createNpc(npcPath("/planetarySisters/nelit.webp"), 10, 1),
];
