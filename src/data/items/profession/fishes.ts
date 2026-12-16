import { createMaterials } from "@/utils/items/createMaterial";
import { FISHES_PART1 } from "./fishesPart1";
import { FISHES_PART2 } from "./fishesPart2";
import { FISHES_PART3 } from "./fishesPart3";

export const FISHES = createMaterials("fishes", {
  ...FISHES_PART1,
  ...FISHES_PART2,
  ...FISHES_PART3,
} as const);
