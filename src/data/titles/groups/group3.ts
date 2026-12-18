import { titleBadgePath } from "@/utils/paths";
import type { TitleDef } from "@/utils/types/player/titles";

export const titleGroup3 = {
  cacadorDeRaros: {
    name: "Caçador de Raros",
    description: "Elimine NPCs raros",
    icon: titleBadgePath("huntRaresNpcs.webp"),
    condition: { type: "killNpcClass", npcClass: "rare" },
    levels: [
      { count: 5, bonus: [{ stat: "technique", value: 1 }] },
      { count: 10, bonus: [{ stat: "technique", value: 2 }] },
      { count: 20, bonus: [{ stat: "technique", value: 3 }] },
      { count: 40, bonus: [{ stat: "technique", value: 5 }] },
      { count: 80, bonus: [{ stat: "technique", value: 8 }] },
    ],
  },
  matadorDeChefes: {
    name: "Matador de Chefões",
    description: "Elimine chefes",
    icon: titleBadgePath("huntBosses.webp"),
    condition: { type: "killNpcClass", npcClass: "boss" },
    levels: [
      { count: 2, bonus: [{ stat: "hp", value: 5 }] },
      { count: 5, bonus: [{ stat: "hp", value: 10 }] },
      { count: 10, bonus: [{ stat: "hp", value: 20 }] },
      { count: 20, bonus: [{ stat: "hp", value: 35 }] },
      { count: 40, bonus: [{ stat: "hp", value: 50 }] },
    ],
  },
  lendario: {
    name: "Lendário",
    description: "Elimine NPCs lendários",
    icon: titleBadgePath("huntLegendaryNpcs.webp"),
    condition: { type: "killNpcClass", npcClass: "legendary" },
    levels: [
      {
        count: 1,
        bonus: [
          { stat: "strength", value: 1 },
          { stat: "technique", value: 1 },
          { stat: "hp", value: 5 },
        ],
      },
      {
        count: 3,
        bonus: [
          { stat: "strength", value: 2 },
          { stat: "technique", value: 2 },
          { stat: "hp", value: 10 },
        ],
      },
      {
        count: 6,
        bonus: [
          { stat: "strength", value: 3 },
          { stat: "technique", value: 3 },
          { stat: "hp", value: 15 },
        ],
      },
      {
        count: 12,
        bonus: [
          { stat: "strength", value: 5 },
          { stat: "technique", value: 5 },
          { stat: "hp", value: 25 },
        ],
      },
      {
        count: 25,
        bonus: [
          { stat: "strength", value: 8 },
          { stat: "technique", value: 8 },
          { stat: "hp", value: 40 },
        ],
      },
    ],
  },
  batalhador: {
    name: "Batalhador",
    description: "Elimine NPCs no total",
    icon: titleBadgePath("defeatNpcs.webp"),
    condition: { type: "killTotal" },
    levels: [
      { count: 50, bonus: [{ stat: "strength", value: 1 }] },
      {
        count: 100,
        bonus: [
          { stat: "strength", value: 1 },
          { stat: "technique", value: 1 },
        ],
      },
      {
        count: 200,
        bonus: [
          { stat: "strength", value: 2 },
          { stat: "technique", value: 2 },
        ],
      },
      {
        count: 500,
        bonus: [
          { stat: "strength", value: 3 },
          { stat: "technique", value: 3 },
        ],
      },
      {
        count: 1000,
        bonus: [
          { stat: "strength", value: 5 },
          { stat: "technique", value: 5 },
        ],
      },
    ],
},
} satisfies Record<string, Omit<TitleDef, "id">>;
