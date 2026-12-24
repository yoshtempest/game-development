import { createMaterials } from "@/utils/items/createMaterial";
import { CROPS_PART1 } from "./cropsPart1";
import { CROPS_PART2 } from "./cropsPart2";
import { CROPS_PART3 } from "./cropsPart3";

export const CROPS = createMaterials("crops", {
  ...CROPS_PART1,
  ...CROPS_PART2,
  ...CROPS_PART3,
} as const);
