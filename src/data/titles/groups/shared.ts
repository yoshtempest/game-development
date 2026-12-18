import { elementBadgePath } from "@/utils/paths";

import type { TitleDef } from "@/utils/types/player/titles";
import type { ElementType } from "@/utils/types/battle/element";

function createElementTitle(element: ElementType) {
  return {
    name: `${element} Killer`,
    description: (level: number) => {
      const bonus = [0, 1, 2, 3, 5, 10][level] ?? 0;
      return `Aumenta dano em ${bonus}% contra NPCs do elemento ${element}`;
    },
    icon: elementBadgePath(`${element.toLowerCase()}.webp`),
    condition: { type: "killElement" as const, element },
    levels: [
      { count: 10, bonus: [] },
      { count: 25, bonus: [] },
      { count: 50, bonus: [] },
      { count: 100, bonus: [] },
      { count: 200, bonus: [] },
    ],
  };
}

/**
 * `Record<ElementType, true>` em vez de `Object.keys({ … })`: a union tem 15
 * elementos e o objeto literal tinha 14 — faltava `Cryo`, e o cast mascarava
 * a omissão. Agora elemento sem linha aqui não compila.
 */
const ELEMENT_SET: Record<ElementType, true> = {
  Aquos: true,
  Pyrus: true,
  Subterra: true,
  Ventus: true,
  Darkus: true,
  Electricus: true,
  Haos: true,
  Metallum: true,
  Natura: true,
  Psychicus: true,
  Nympha: true,
  Cryo: true,
  Draco: true,
  Umbra: true,
  Normalis: true,
};

const ELEMENT_LIST = Object.keys(ELEMENT_SET) as ElementType[];

export const ELEMENT_TITLES = ELEMENT_LIST.reduce(
  (titles, element) => {
    titles[`kill${element}`] = createElementTitle(element);
    return titles;
  },
  {} as Record<`kill${ElementType}`, Omit<TitleDef, "id">>,
);

