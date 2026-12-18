import type { TitleDef } from "@/utils/types/player/titles";
import { createTitles } from "@/utils/titles/createTitles";
import { titleGroup1 } from "./groups/group1";
import { titleGroup2 } from "./groups/group2";
import { titleGroup3 } from "./groups/group3";
import { titleGroup4 } from "./groups/group4";

export type { TitleDef } from "@/utils/types/player/titles";
/**
 * Tabela de títulos dividida por grupos; `TITLES` continua sendo o único
 * ponto de consulta e mantém o tipo derivado de `createTitles`.
 */
export const TITLES = createTitles({
  ...titleGroup1,
  ...titleGroup2,
  ...titleGroup3,
  ...titleGroup4,
});


export type TitleId = keyof typeof TITLES;

export const TITLE_IDS = Object.keys(TITLES) as TitleId[];

export function isTitleId(value: unknown): value is TitleId {
  return typeof value === "string" && value in TITLES;
}

export function getTitleById(id: string): TitleDef | undefined {
  return isTitleId(id) ? TITLES[id] : undefined;
}
