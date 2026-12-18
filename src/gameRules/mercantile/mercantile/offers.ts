import { ITEMS } from "@/data/items";
import type { InventoryItem } from "@/utils/types/player/inventory";

import {
  BUY_WANT_POOL,
  SELL_WANT_POOL,
  clampQty,
  getOfferable,
  getItemUnitValue,
  pick,
  uid,
} from "./helpers";
import { MERCANTILE_SLOTS } from "./types";
import type { MercantileOffer } from "./types";

export function makeOffer(
  items: InventoryItem[],
  now: number,
  mode: "buy" | "sell",
): MercantileOffer | null {
  const offerable = getOfferable(items);
  const giveBase =
    mode === "buy"
      ? pick([
          { id: "kwanzas" as ItemId, value: getItemUnitValue("kwanzas"), maxQty: 5000 },
          { id: "hypercoin" as ItemId, value: getItemUnitValue("hypercoin"), maxQty: 200 },
        ].filter((c) => offerable.some((o) => o.id === c.id) || true))
      : pick(offerable.filter((o) => o.id !== "kwanzas" && o.id !== "hypercoin"));

  if (!giveBase) return null;

  const maxGive =
    mode === "buy"
      ? (giveBase.id === "kwanzas" ? 1200 : 20)
      : Math.max(1, Math.min(giveBase.maxQty, 10));
  const minGive =
    mode === "buy"
      ? (giveBase.id === "kwanzas" ? 100 : 1)
      : 1;
  const giveQty = clampQty(minGive + Math.floor(Math.random() * (maxGive - minGive + 1)));
  const giveValue = giveQty * giveBase.value;

  const pool = mode === "buy" ? BUY_WANT_POOL : SELL_WANT_POOL;
  const candidates = pool
    .filter((id) => id !== giveBase.id && Boolean(ITEMS[id]))
    .map((id) => ({ id, value: getItemUnitValue(id) }));

  let best: { id: ItemId; qty: number; diff: number } | null = null;
  for (const c of candidates) {
    const rawQty = giveValue / c.value;
    const qty = clampQty(rawQty);
    const cappedQty = c.id === "kwanzas" ? Math.min(qty, 9999) : Math.min(qty, 99);
    const diff = Math.abs(cappedQty * c.value - giveValue);
    const ratio = giveValue === 0 ? 1 : diff / giveValue;
    if (ratio > 0.6) continue;
    if (!best || diff < best.diff) best = { id: c.id, qty: cappedQty, diff };
  }

  const fallbackWant: ItemId =
    mode === "buy" ? "porcao_arroz" : "kwanzas";
  const want = best ?? { id: fallbackWant, qty: clampQty(giveValue / getItemUnitValue(fallbackWant)), diff: 0 };

  return {
    id: uid(),
    give: { itemId: giveBase.id, quantity: giveQty },
    want: { itemId: want.id, quantity: want.qty },
    availableAt: now,
    completed: false,
    mode,
  };
}

export function generateMercantileOffers(
  items: InventoryItem[],
  now = Date.now(),
): MercantileOffer[] {
  // Sempre 2 compras (dá kwanzas/hypercoins por item) + 1 venda (dá item por kwanzas/comida).
  const modes: Array<"buy" | "sell"> = ["buy", "buy", "sell"];
  // embaralha posição do slot de venda
  for (let i = modes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = modes[i]!;
    modes[i] = modes[j]!;
    modes[j] = tmp;
  }

  const offers: MercantileOffer[] = [];
  for (const mode of modes) {
    const offer = makeOffer(items, now, mode);
    if (offer) {
      offers.push(offer);
      continue;
    }
    // fallback seguro por modo
    if (mode === "buy") {
      offers.push({
        id: uid(),
        give: { itemId: "kwanzas", quantity: 150 + offers.length * 100 },
        want: { itemId: (BUY_WANT_POOL[offers.length % BUY_WANT_POOL.length] ?? "porcao_arroz") as ItemId, quantity: 1 },
        availableAt: now,
        completed: false,
        mode: "buy",
      });
    } else {
      offers.push({
        id: uid(),
        give: { itemId: (getOfferable(items).find((o) => o.id !== "kwanzas" && o.id !== "hypercoin")?.id ?? "porcao_arroz") as ItemId, quantity: 1 },
        want: { itemId: "kwanzas", quantity: 120 },
        availableAt: now,
        completed: false,
        mode: "sell",
      });
    }
  }
  return offers.slice(0, MERCANTILE_SLOTS);
}
