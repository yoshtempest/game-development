import type { CropLevel } from "@/data/professions/cropLevels";
import {
  GATHER_RARE_XP_MULTIPLIER,
  getGatherXpMultiplier,
} from "./proficiency";

export type CropGatherResult = {
  items: { itemId: ItemId; qty: number }[];
  xpGained: number;
};

/** Rola uma colheita. O chamador garante `playerLevel >= crop.cropLevel`. */
export function rollCropGather(
  crop: CropLevel,
  playerLevel: number,
): CropGatherResult {
  const items: CropGatherResult["items"] = [
    { itemId: crop.commonId, qty: 1 },
    { itemId: crop.seedId, qty: 1 },
  ];

  const hasRareDrop = Math.random() < crop.rareChance;
  if (hasRareDrop) items.push({ itemId: crop.rareId, qty: 1 });

  const xpGained = Math.round(
    crop.xp *
      getGatherXpMultiplier(playerLevel, crop.cropLevel) *
      (hasRareDrop ? GATHER_RARE_XP_MULTIPLIER : 1),
  );
  return { items, xpGained };
}
