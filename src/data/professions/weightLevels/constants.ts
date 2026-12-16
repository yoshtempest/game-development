import { createLevels } from "@/utils/professions/createLevel";
import type { WeightLevel } from "./types";
import { WEIGHT_LEVELS_LOW } from "./constantsPart1";
import { WEIGHT_LEVELS_HIGH } from "./constantsPart2";

export const WEIGHT_LEVELS: WeightLevel[] = createLevels("weightLevel", [
  ...WEIGHT_LEVELS_LOW,
  ...WEIGHT_LEVELS_HIGH,
]);

/** Nível máximo de peso existente no jogo (topo da tabela). */
export const MAX_WEIGHT_LEVEL =
  WEIGHT_LEVELS[WEIGHT_LEVELS.length - 1]?.weightLevel ?? 0;
