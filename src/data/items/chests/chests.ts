import { chestTables1 } from "./tables/tables1";
import { chestTables2 } from "./tables/tables2";
import { rollChestDrops } from "./rollChest";
import type { ChestDropResult, ChestDropTable } from "./types";

export type { ChestDropResult, ChestDropTable } from "./types";

/** Tabelas de baú divididas por raridade e remontadas aqui. */
export const CHEST_DROP_TABLES: Record<NPCClass, ChestDropTable> = {
  ...chestTables1,
  ...chestTables2,
};

/** Sorteia o conteúdo de um baú (ver regras em `rollChest.ts`). */
export function openChest(
  chestTier: NPCClass,
  petChance?: number,
): ChestDropResult {
  return rollChestDrops(chestTier, CHEST_DROP_TABLES[chestTier], petChance);
}
