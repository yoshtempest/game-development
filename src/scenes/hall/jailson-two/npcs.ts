import { npcPath } from "@/utils/paths";

import { createNpc } from "@/scenes/shared/factories";

export const jailsonTwoNpcs = [
  createNpc(npcPath("/jailson/default.webp"), 9, 1),
  createNpc(npcPath("/slimita/up.webp"), 9, 2),
];
