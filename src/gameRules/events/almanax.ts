import { getXPToNextLevel } from "@/utils/character/progress";

/** Parte da barra de XP que o Almanax dá por dia (issue #79). */
export const ALMANAX_XP_FRACTION = 0.1;

/** 10% da barra do nível atual: vale o mesmo esforço em qualquer nível. */
export function getAlmanaxXp(level: number): number {
  return Math.ceil(getXPToNextLevel(level) * ALMANAX_XP_FRACTION);
}
