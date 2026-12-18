import { titleBadgePath } from "@/utils/paths";
import type { TitleDef } from "@/utils/types/player/titles";

export const titleGroup2 = {
  invicto: {
    name: "Invicto",
    description: "Vença batalhas consecutivamente sem perder",
    icon: titleBadgePath("invict.webp"),
    condition: { type: "consecutiveWins" },
    levels: [
      { count: 20, bonus: [{ stat: "damage", value: 4 }] },
      { count: 50, bonus: [{ stat: "damage", value: 8 }] },
      { count: 100, bonus: [{ stat: "damage", value: 16 }] },
      { count: 200, bonus: [{ stat: "damage", value: 32 }] },
      { count: 400, bonus: [{ stat: "damage", value: 64 }] },
    ],
  },
  defensor: {
    name: "Defensor",
    description: "Bloqueie ataques",
    icon: titleBadgePath("blockAttacks.webp"),
    condition: { type: "blockCount" },
    levels: [
      { count: 25, bonus: [{ stat: "shield", value: 5 }] },
      { count: 75, bonus: [{ stat: "shield", value: 10 }] },
      { count: 150, bonus: [{ stat: "shield", value: 20 }] },
      { count: 300, bonus: [{ stat: "shield", value: 35 }] },
      { count: 500, bonus: [{ stat: "shield", value: 50 }] },
      { count: 750, bonus: [{ stat: "shield", value: 75 }] },
      { count: 1000, bonus: [{ stat: "shield", value: 100 }] },
      { count: 2500, bonus: [{ stat: "shield", value: 200 }] },
      { count: 5000, bonus: [{ stat: "shield", value: 350 }] },
      { count: 10000, bonus: [{ stat: "shield", value: 500 }] },
      { count: 25000, bonus: [{ stat: "shield", value: 1250 }] },
      { count: 50000, bonus: [{ stat: "shield", value: 2500 }] },
      { count: 100000, bonus: [{ stat: "shield", value: 50000 }] },
    ],
  },
  acertadorDeCabras: {
    name: "Caçador de bodes",
    description: "Elimine bodes",
    icon: titleBadgePath("goat.webp"),
    condition: { type: "killNpcType", npcTypePrefix: "goat" },
    levels: [
      { count: 10, bonus: [{ stat: "damage", value: 2 }] },
      { count: 25, bonus: [{ stat: "damage", value: 3 }] },
      { count: 50, bonus: [{ stat: "damage", value: 5 }] },
      { count: 100, bonus: [{ stat: "damage", value: 8 }] },
      { count: 200, bonus: [{ stat: "damage", value: 12 }] },
    ],
  },
  exterminadorDeFigurantes: {
    name: "Exterminador de Figurantes",
    description: "Elimine figurantes de cultos",
    icon: titleBadgePath("slainFigurants.webp"),
    condition: { type: "killNpcType", npcTypePrefix: "figurant" },
    levels: [
      { count: 10, bonus: [{ stat: "strength", value: 1 }] },
      { count: 25, bonus: [{ stat: "strength", value: 2 }] },
      { count: 50, bonus: [{ stat: "strength", value: 3 }] },
      { count: 100, bonus: [{ stat: "strength", value: 5 }] },
      { count: 200, bonus: [{ stat: "strength", value: 8 }] },
    ],
},
} satisfies Record<string, Omit<TitleDef, "id">>;
