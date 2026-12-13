import { ITEMS } from "@/data/items";
import type { InventoryItem } from "@/utils/types/player/inventory";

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

type ItemValue = { id: ItemId; value: number; maxQty: number };

const TYPE_VALUE: Record<string, number> = {
  food: 12,
  potion: 35,
  material: 20,
  none: 15,
};

function getItemUnitValue(itemId: ItemId): number {
  const item = ITEMS[itemId];
  if (!item) return 10;
  if (itemId === "kwanzas") return 1;
  if (itemId === "hypercoin") return 60;
  return TYPE_VALUE[item.type] ?? 15;
}

function clampQty(qty: number): number {
  return Math.max(1, Math.floor(qty));
}

function pick<T>(arr: T[]): T | undefined {
  if (arr.length === 0) return undefined;
  return arr[Math.floor(Math.random() * arr.length)];
}

function uid(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

const BUY_WANT_POOL: ItemId[] = [
  "queijo_cabra",
  "porcao_arroz",
  "ovo_piupiu",
  "xp_potion_common",
  "xp_potion_rare",
  "goat_horn",
  "hungry_essence",
  "figurant_totem",
  "rare_scale",
];

const SELL_WANT_POOL: ItemId[] = [
  "kwanzas",
  "queijo_cabra",
  "porcao_arroz",
  "ovo_piupiu",
];

/** Itens que o jogador pode oferecer (tem no inventário, qty > 0). */
function getOfferable(items: InventoryItem[]): ItemValue[] {
  return items
    .filter((it) => (it.qty ?? 1) > 0 && Boolean(ITEMS[it.id]))
    .map((it) => ({
      id: it.id,
      value: getItemUnitValue(it.id),
      maxQty: it.qty ?? 1,
    }));
}

function makeOffer(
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

export function getResourceName(itemId: ItemId): string {
  return ITEMS[itemId]?.name ?? itemId;
}

export function getResourceImage(itemId: ItemId): string | undefined {
  const item = ITEMS[itemId];
  return item?.image;
}

export function getResourceValue(itemId: ItemId, quantity: number): number {
  return getItemUnitValue(itemId) * clampQty(quantity);
}

/** Validação simples de "troca justa" para troca personalizada. */
export function isFairCustomTrade(
  give: MercantileResource,
  want: MercantileResource,
): boolean {
  const giveValue = getResourceValue(give.itemId, give.quantity);
  const wantValue = getResourceValue(want.itemId, want.quantity);
  if (giveValue <= 0 || wantValue <= 0) return false;
  // quer algo muito mais valioso que o oferecido
  return wantValue <= giveValue * 1.15;
}
