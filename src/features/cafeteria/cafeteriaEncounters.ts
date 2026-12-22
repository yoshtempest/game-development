import type { RandomEncounterConfig } from "@/utils/types/battle/randomEncounter";
import { CAFETERIA_RETURN_KEY } from "@/data/storageKeys";

/** Configuração dos encontros aleatórios da cafeteria. */
export const CAFETERIA_ENCOUNTER_OPTIONS: RandomEncounterConfig = {
  storageKey: CAFETERIA_RETURN_KEY,
  blockedTiles: [
    { x: 4, y: 4 },
    { x: 4, y: 3 },
    { x: 12, y: 3 },
    { x: 12, y: 4 },
    { x: 8, y: 10 },
    { x: 8, y: 2 },
    { x: 8, y: 3 },
  ],
  encounters: [
    { route: "/battle/rice", weight: 1 },
    { route: "/battle/piupiu", weight: 1 },
    { route: "/battle/goat", weight: 1 },
  ],
  npcLevelRange: [4, 8],
  alfaChance: 0.005,
  locationId: "cafeteria",
};
