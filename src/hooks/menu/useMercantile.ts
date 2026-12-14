import { useCallback, useEffect, useMemo, useState } from "react";

import { ITEMS } from "@/data/items";
import { MERCANTILE_KEY } from "@/data/storageKeys";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useToast } from "@/contexts/ToastContext";
import { coinPath } from "@/utils/paths";
import {
  EMPTY_MERCANTILE_STATE,
  MERCANTILE_REFRESH_MS,
  generateMercantileOffers,
  getResourceImage,
  getResourceName,
  isFairCustomTrade,
  normalizeMercantileState,
  reconcileMercantileState,
  type MercantileOffer,
  type MercantileResource,
  type MercantileState,
} from "@/gameRules/mercantile/mercantile";

function canAfford(
  inventory: { id: ItemId; qty?: number }[],
  give: MercantileResource,
): boolean {
  const owned = inventory.find((it) => it.id === give.itemId)?.qty ?? 0;
  return owned >= give.quantity;
}

export function useMercantile() {
  const { items, addItem, removeItem, hasSpaceFor, maxSlots } = useInventory();
  const { showToast } = useToast();
  const [state, setState] = useCompressedStorage<MercantileState>(
    MERCANTILE_KEY,
    EMPTY_MERCANTILE_STATE,
    normalizeMercantileState,
  );
  const [now, setNow] = useState(() => Date.now());

  // Tick para atualizar cooldowns na UI.
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Inicializa e reconciliar quando cooldown termina / inventário muda.
  useEffect(() => {
    setState((prev) => {
      const base =
        prev.offers.length === 0
          ? { offers: generateMercantileOffers(items, Date.now()) }
          : prev;
      return reconcileMercantileState(base, items, Date.now());
    });
  }, [now, items, setState]);

  const offers = useMemo(() => state.offers, [state.offers]);

  const acceptOffer = useCallback(
    (offerId: string) => {
      const offer = offers.find((o) => o.id === offerId);
      if (!offer || offer.completed) return;
      if (!canAfford(items, offer.give)) {
        showToast({
          icon: getResourceImage(offer.give.itemId) ?? coinPath("kwanzas.webp"),
          text: `Você não tem ${offer.give.quantity}x ${getResourceName(offer.give.itemId)}.`,
          duration: 2400,
        });
        return;
      }

      // Garante espaço para o item recebido (se não for o mesmo tipo/stack simples).
      if (offer.want.itemId !== offer.give.itemId) {
        const fits = hasSpaceFor([{ id: offer.want.itemId, qty: offer.want.quantity }]);
        if (!fits) {
          showToast({
            icon: coinPath("kwanzas.webp"),
            text: "Mochila cheia: libere espaço para receber a troca.",
            duration: 2400,
          });
          return;
        }
      }

      removeItem(offer.give.itemId, offer.give.quantity);
      addItem({ id: offer.want.itemId, qty: offer.want.quantity });

      setState((prev) => ({
        offers: prev.offers.map((o) =>
          o.id === offerId
            ? { ...o, completed: true, availableAt: Date.now() + MERCANTILE_REFRESH_MS }
            : o,
        ),
      }));

      showToast({
        icon: getResourceImage(offer.want.itemId) ?? coinPath("kwanzas.webp"),
        text: `Troca feita: ${offer.give.quantity}x ${getResourceName(offer.give.itemId)} por ${offer.want.quantity}x ${getResourceName(offer.want.itemId)}.`,
        duration: 3200,
      });
    },
    [addItem, hasSpaceFor, items, offers, showToast, removeItem, setState],
  );

  const doCustomTrade = useCallback(
    (give: MercantileResource, want: MercantileResource) => {
      if (!ITEMS[give.itemId] || !ITEMS[want.itemId]) return;
      if (give.itemId === want.itemId) {
        showToast({
          icon: coinPath("kwanzas.webp"),
          text: "Escolha itens diferentes para trocar.",
          duration: 2200,
        });
        return;
      }
      if (!isFairCustomTrade(give, want)) {
        showToast({
          icon: coinPath("kwanzas.webp"),
          text: "Troca injusta: ofereça algo de valor semelhante.",
          duration: 2600,
        });
        return;
      }
      if (!canAfford(items, give)) {
        showToast({
          icon: getResourceImage(give.itemId) ?? coinPath("kwanzas.webp"),
          text: `Você não tem ${give.quantity}x ${getResourceName(give.itemId)}.`,
          duration: 2400,
        });
        return;
      }
      if (want.itemId !== give.itemId) {
        const fits = hasSpaceFor([{ id: want.itemId, qty: want.quantity }]);
        if (!fits) {
          showToast({
            icon: coinPath("kwanzas.webp"),
            text: "Mochila cheia: libere espaço para receber a troca.",
            duration: 2400,
          });
          return;
        }
      }
      removeItem(give.itemId, give.quantity);
      addItem({ id: want.itemId, qty: want.quantity });
      showToast({
        icon: getResourceImage(want.itemId) ?? coinPath("kwanzas.webp"),
        text: `Troca feita: ${give.quantity}x ${getResourceName(give.itemId)} por ${want.quantity}x ${getResourceName(want.itemId)}.`,
        duration: 3200,
      });
    },
    [addItem, hasSpaceFor, items, showToast, removeItem],
  );

  const getRemainingMs = useCallback(
    (offer: MercantileOffer) => Math.max(0, offer.availableAt - now),
    [now],
  );

  const inventoryOptions = useMemo(() => {
    return items
      .filter((it) => (it.qty ?? 1) > 0 && Boolean(ITEMS[it.id]))
      .map((it) => ({
        id: it.id,
        name: getResourceName(it.id),
        qty: it.qty ?? 1,
        image: getResourceImage(it.id),
      }));
  }, [items]);

  const allWantOptions = useMemo(() => {
    return (Object.keys(ITEMS) as ItemId[]).map((id) => ({
      id,
      name: ITEMS[id]?.name ?? id,
      image: ITEMS[id]?.image,
    }));
  }, []);

  const getOwnedQty = useCallback(
    (itemId: ItemId) => items.find((it) => it.id === itemId)?.qty ?? 0,
    [items],
  );

  return {
    offers,
    now,
    acceptOffer,
    doCustomTrade,
    getRemainingMs,
    inventoryOptions,
    allWantOptions,
    maxSlots,
    getOwnedQty,
  };
}
