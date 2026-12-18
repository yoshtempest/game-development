import { titleBadgePath } from "@/utils/paths";
import { ELEMENT_TITLES } from "./shared";
import type { TitleDef } from "@/utils/types/player/titles";

export const titleGroup1 = {
  ...ELEMENT_TITLES,
  colecaoDePets: {
    name: "Colecionador de Pets",
    description: (level: number) => {
      const bonus = [0, 1, 2, 3, 5, 10][level] ?? 0;
      return `Aumenta chance de drop de pets em ${bonus}%`;
    },
    icon: titleBadgePath("defeatNpcs.webp"),
    condition: { type: "petDrop" },
    levels: [
      { count: 1, bonus: [] },
      { count: 2, bonus: [] },
      { count: 4, bonus: [] },
      { count: 8, bonus: [] },
      { count: 16, bonus: [] },
    ],
  },
  cacadorDeAlfas: {
    name: "Caçador de Alfas",
    description: (level: number) => {
      const bonus = [0, 1, 2, 3, 5, 10][level] ?? 0;
      return `Aumenta chance de encontrar um alfa em ${bonus}%`;
    },
    icon: titleBadgePath("huntBosses.webp"),
    condition: { type: "killAlfa" },
    levels: [
      { count: 1, bonus: [] },
      { count: 5, bonus: [] },
      { count: 10, bonus: [] },
      { count: 20, bonus: [] },
      { count: 40, bonus: [] },
      { count: 80, bonus: [] },
    ],
  },
  mestreDosElementos: {
    name: "Mestre dos Elementos",
    description: "Elimine NPCs de todos os elementos",
    icon: titleBadgePath("dragonSlayer.webp"),
    condition: { type: "killAllElements" },
    levels: [
      { count: 5, bonus: [{ stat: "percentAllStats", value: 1 }] },
      { count: 8, bonus: [{ stat: "percentAllStats", value: 2 }] },
      { count: 10, bonus: [{ stat: "percentAllStats", value: 3 }] },
      { count: 12, bonus: [{ stat: "percentAllStats", value: 4 }] },
      { count: 14, bonus: [{ stat: "percentAllStats", value: 5 }] },
    ],
  },
  matadorDeMortos: {
    name: "Matador de Mortos",
    description: "Elimine NPCs do tipo hungry",
    icon: titleBadgePath("killHungrys.webp"),
    condition: { type: "killNpcType", npcTypePrefix: "hungry" },
    levels: [
      { count: 20, bonus: [{ stat: "damage", value: 2 }] },
      { count: 50, bonus: [{ stat: "damage", value: 4 }] },
      { count: 100, bonus: [{ stat: "damage", value: 6 }] },
      { count: 200, bonus: [{ stat: "damage", value: 8 }] },
      { count: 400, bonus: [{ stat: "damage", value: 12 }] },
    ],
},
} satisfies Record<string, Omit<TitleDef, "id">>;
