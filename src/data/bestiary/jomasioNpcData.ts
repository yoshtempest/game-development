import { getNpcAlfaData } from "./npcAlfas";
import type { NpcLocation } from "@/utils/types/player/bestiary";

export function createNpcData(
  npcType: string,
  data: {
    name: string;
    description: string;
    location: NpcLocation;
    attacks: string[];
  },
) {
  const alfa = getNpcAlfaData(npcType);

  return {
    ...data,
    ...(alfa && {
      isAlfa: true,
      baseNpcType: alfa.baseNpcType,
    }),
  };
}

