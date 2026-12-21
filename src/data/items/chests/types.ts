import type { EquipmentRank } from "@/utils/types/player/equipment";

export type ChestDropTable = {
  materialWeights: Record<string, number>;
  equipmentRankWeights: Record<EquipmentRank, number>;
  petDropChance: number;
};

export type ChestDropResult = {
  materials: Array<{ id: string; name: string; qty: number }>;
  equipment: Array<{
    id: EquipmentId;
    name: string;
    slot: EquipmentSlot;
    rank: EquipmentRank;
    enhance: number;
  }>;
  pets: Array<{
    id: EquipmentId;
    name: string;
    slot: EquipmentSlot;
    rank: EquipmentRank;
    enhance: number;
  }>;
};
