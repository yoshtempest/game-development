import { createMaterials } from "@/utils/items/createMaterial";
import { WEIGHTS_PART1 } from "./weightsPart1";
import { WEIGHTS_PART2 } from "./weightsPart2";
import { WEIGHTS_PART3 } from "./weightsPart3";

export const WEIGHTS = createMaterials("weights", {
  ...WEIGHTS_PART1,
  ...WEIGHTS_PART2,
  ...WEIGHTS_PART3,
} as const);
