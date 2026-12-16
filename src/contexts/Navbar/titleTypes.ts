import type { ElementType } from "@/utils/types/battle/element";
import type { TitleId } from "@/data/titles";
import type {
  TitleBonusMap,
  TitlesData,
} from "@/utils/types/player/titles";

export type TitleContextType = {
  titlesData: TitlesData;
  getBonus: () => TitleBonusMap;
  getElementDamageBonus: (npcElementTypes: readonly ElementType[]) => number;
  getPetDropBonus: () => number;
  getAlfaSpawnBonus: () => number;
  incrementKillCounter: (npcType: string, npcClass: string) => void;
  incrementBlockCounter: () => void;
  incrementDamageTaken: (amount: number) => void;
  incrementDamageDealt: (amount: number) => void;
  incrementDodgeCounter: () => void;
  incrementPetDropCounter: () => void;
  incrementAlfaKillCounter: () => void;
  handleDefeat: () => void;
  equipTitle: (id: TitleId) => void;
  unequipTitle: () => void;
};
