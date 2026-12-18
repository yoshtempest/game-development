/**
 * Regras mercantis divididas por responsabilidade: constantes/tipos, preços,
 * geração de ofertas e reconciliação de estado. O barrel preserva a API.
 */
export {
  MERCANTILE_REFRESH_MS,
  MERCANTILE_SLOTS,
  MERCANTILE_UNLOCK_LEVEL,
  EMPTY_MERCANTILE_STATE,
} from "./mercantile/types";
export type { MercantileResource, MercantileOffer, MercantileState } from "./mercantile/types";
export {
  getResourceName,
  getResourceImage,
  getResourceValue,
  isFairCustomTrade,
} from "./mercantile/helpers";
export { generateMercantileOffers } from "./mercantile/offers";
export { normalizeMercantileState, reconcileMercantileState } from "./mercantile/state";
