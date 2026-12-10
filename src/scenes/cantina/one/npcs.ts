import { npcPath } from "@/utils/paths";

import { createNpc } from "@/scenes/shared/factories";

export const cantinaOneNpcs = [
  createNpc(
    (ctx) => {
      const hasDirectorEscape = ctx.quests.some(
        (q) => q.id === "director_escape",
      );
      const hasX1Jhowsimar = ctx.quests.some((q) => q.id === "x1_jhowsimar");

      if (
        ctx.dialogueIndex !== undefined &&
        hasDirectorEscape &&
        !hasX1Jhowsimar
      ) {
        if (ctx.dialogueIndex <= 1) return npcPath("/jhowsimar/sleeping.webp");
        if (ctx.dialogueIndex === 2) return npcPath("/jhowsimar/wakingUp.webp");
        return npcPath("/jhowsimar/right.webp");
      }
      return npcPath("/jhowsimar/default.webp");
    },
    11,
    3,
    (src) => (src.includes("right.webp") ? 1.3 : undefined),
  ),
  createNpc(npcPath("/brothers/default.webp"), 19, 3),
];
