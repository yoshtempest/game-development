import { ITEMS } from "@/data/items";
import type { InventoryItem } from "@/utils/types/player/inventory";

import { clampQty, uid } from "./helpers";
import { generateMercantileOffers, makeOffer } from "./offers";
import { EMPTY_MERCANTILE_STATE, MERCANTILE_SLOTS } from "./types";
import type { MercantileOffer, MercantileResource, MercantileState } from "./types";

export function normalizeMercantileState(raw: unknown): MercantileState {
  if (!raw || typeof raw !== "object") return EMPTY_MERCANTILE_STATE;
  const obj = raw as Partial<MercantileState>;
  if (!Array.isArray(obj.offers)) return EMPTY_MERCANTILE_STATE;
  const offers: MercantileOffer[] = [];
  for (const o of obj.offers) {
    if (!o || typeof o !== "object") continue;
    const offer = o as Partial<MercantileOffer>;
    const give = offer.give as MercantileResource | undefined;
    const want = offer.want as MercantileResource | undefined;
    if (!give || !want) continue;
    if (typeof give.itemId !== "string" || typeof want.itemId !== "string") continue;
    if (!ITEMS[give.itemId as ItemId] || !ITEMS[want.itemId as ItemId]) continue;
    offers.push({
      id: typeof offer.id === "string" ? offer.id : uid(),
      give: { itemId: give.itemId as ItemId, quantity: clampQty(Number(give.quantity) || 1) },
      want: { itemId: want.itemId as ItemId, quantity: clampQty(Number(want.quantity) || 1) },
      availableAt: typeof offer.availableAt === "number" ? offer.availableAt : 0,
      completed: Boolean(offer.completed),
      mode: offer.mode === "sell" ? "sell" : "buy",
    });
  }
  return { offers: offers.slice(0, MERCANTILE_SLOTS) };
}

/** Garante 3 slots; slots concluídos cujo cooldown passou são regenerados. */
export function reconcileMercantileState(
  state: MercantileState,
  items: InventoryItem[],
  now = Date.now(),
): MercantileState {
  let changed = false;
  let offers: MercantileOffer[] = state.offers.slice(0, MERCANTILE_SLOTS).map((offer) => {
    if (offer.completed && now >= offer.availableAt) {
      const next = makeOffer(items, now, offer.mode);
      if (next) {
        changed = true;
        return next;
      }
      changed = true;
      return { ...offer, id: uid(), completed: false, availableAt: now };
    }
    return offer;
  });

  if (offers.length === 0) {
    offers = generateMercantileOffers(items, now);
    changed = true;
  }

  while (offers.length < MERCANTILE_SLOTS) {
    // mantém regra: no máximo 1 venda
    const hasSell = offers.some((o) => o.mode === "sell");
    const mode: "buy" | "sell" = hasSell ? "buy" : "sell";
    const next = makeOffer(items, now, mode) ?? generateMercantileOffers(items, now)[0];
    if (!next) break;
    offers.push({ ...next, id: uid(), mode });
    changed = true;
  }

  // Garante no máximo 1 venda.
  const sellIndexes = offers
    .map((o, i) => (o.mode === "sell" ? i : -1))
    .filter((i) => i >= 0);
  if (sellIndexes.length > 1) {
    for (let k = 1; k < sellIndexes.length; k++) {
      const idx = sellIndexes[k]!;
      const replacement = makeOffer(items, now, "buy");
      if (replacement) {
        offers[idx] = replacement;
        changed = true;
      }
    }
  }
  if (sellIndexes.length === 0 && offers.length > 0) {
    const replacement = makeOffer(items, now, "sell");
    if (replacement) {
      offers[offers.length - 1] = replacement;
      changed = true;
    }
  }

  return changed || offers.length !== state.offers.length ? { offers: offers.slice(0, MERCANTILE_SLOTS) } : state;
}
