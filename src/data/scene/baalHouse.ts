import { BOCAINA_ROUTE } from "@/scenes/shared/routes";

/** A casa só abre no nível 50 (issue #73). */
export const BAAL_HOUSE_LEVEL = 50;
export const BAAL_HOUSE_ROUTE = `${BOCAINA_ROUTE}/casa-do-baal`;
export const BAAL_BATTLE_ROUTE = "/battle/baal";

export const BAAL_SPOT = { x: 8, y: 6 } as const;

/** Velas em volta do Baal; ninguém passa por cima delas. */
export const BAAL_CANDLES = [
  { x: 5, y: 4 },
  { x: 8, y: 3 },
  { x: 11, y: 4 },
  { x: 4, y: 7 },
  { x: 12, y: 7 },
  { x: 6, y: 9 },
  { x: 10, y: 9 },
] as const;
