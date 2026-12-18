/** Constantes e tipos do sistema mercantil. */
export const MERCANTILE_REFRESH_MS = 10 * 60 * 1000;
export const MERCANTILE_SLOTS = 3;
export const MERCANTILE_UNLOCK_LEVEL = 20;

export type MercantileResource = {
  itemId: ItemId;
  quantity: number;
};

export type MercantileOffer = {
  id: string;
  give: MercantileResource;
  want: MercantileResource;
  /** Quando concluída, volta a ficar disponível neste timestamp. */
  availableAt: number;
  completed: boolean;
  mode: "buy" | "sell";
};

export type MercantileState = {
  offers: MercantileOffer[];
};

export const EMPTY_MERCANTILE_STATE: MercantileState = { offers: [] };
