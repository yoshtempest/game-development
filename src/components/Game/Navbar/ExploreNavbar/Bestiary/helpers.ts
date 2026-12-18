import { BESTIARY_DATA, BESTIARY_NPC_ORDER } from "@/data/bestiary";
import { getNpcElementTypes } from "@/data/types/npcElementTypes";
import type { NPCClass } from "@/data/npc";
import {
  getNpcClass,
  getLinkedTitles,
  getDropItems,
} from "@/gameRules/npc/bestiary";
import type { ElementType } from "@/utils/types/battle/element";

export const ELEMENTS: ElementType[] = [
  "Aquos",
  "Pyrus",
  "Subterra",
  "Ventus",
  "Darkus",
  "Electricus",
  "Haos",
  "Metallum",
  "Natura",
  "Psychicus",
  "Nympha",
  "Cryo",
  "Draco",
  "Umbra",
  "Normalis",
];

type BuildEntriesOptions = {
  elementFilter: ElementType | "all";
  classFilter: NPCClass | "all";
  hasEncountered: (npcType: string) => boolean;
  getKills: (npcType: string) => number;
};

/**
 * A lista filtrada alimenta a navegação por teclado: sem isso as setas
 * caminhavam pela ordem completa e pulavam para fora dos resultados.
 */
export function buildBestiaryEntries({
  elementFilter,
  classFilter,
  hasEncountered,
  getKills,
}: BuildEntriesOptions) {
  return BESTIARY_NPC_ORDER.flatMap((npcType) => {
    const entry = BESTIARY_DATA[npcType];
    if (!entry) return [];

    const encountered = hasEncountered(npcType);
    const npcClass = getNpcClass(npcType);

    // Filtro de classe: NPC sem classe declarada não casa com nenhuma opção.
    if (classFilter !== "all" && npcClass !== classFilter) return [];

    // Filtro de tipagem: multi-tipagem conta se qualquer coluna bater.
    if (
      elementFilter !== "all" &&
      !getNpcElementTypes(npcType).includes(elementFilter)
    ) {
      return [];
    }

    return [
      {
        ...entry,
        npcType,
        encountered,
        kills: getKills(npcType),
        npcClass,
        linkedTitles:
          encountered && npcClass ? getLinkedTitles(npcType, npcClass) : [],
        dropItems:
          encountered && npcClass ? getDropItems(npcClass, npcType) : [],
      },
    ];
  });
}

export type BestiaryEntry = ReturnType<typeof buildBestiaryEntries>[number];
