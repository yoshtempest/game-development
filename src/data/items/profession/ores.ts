import { createMaterials } from "@/utils/items/createMaterial";
import { ORES_PART1 } from "./oresPart1";
import { ORES_PART2 } from "./oresPart2";
import { ORES_PART3 } from "./oresPart3";

export const ORES = createMaterials("ores", {
  ...ORES_PART1,
  ...ORES_PART2,
  ...ORES_PART3,
} as const);
