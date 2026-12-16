import { createMaterials } from "@/utils/items/createMaterial";
import { WOODS_PART1 } from "./woodsPart1";
import { WOODS_PART2 } from "./woodsPart2";
import { WOODS_PART3 } from "./woodsPart3";

const toFileName = (id: string) =>
  id.replace(/_wood$/, "").replace(/^moon_of_changing_eras$/, "moon");

export const WOODS = createMaterials(
  "woods",
  {
    ...WOODS_PART1,
    ...WOODS_PART2,
    ...WOODS_PART3,
  } as const,
  toFileName,
);
