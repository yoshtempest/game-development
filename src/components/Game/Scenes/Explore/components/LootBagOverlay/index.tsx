import type { Dispatch, SetStateAction } from "react";

import { LootBagModal } from "@/components/Game/Map/LootBag/LootBagModal";
import type { useGroundItems } from "@/contexts/Item/GroundItemContext";
import type { useInventory } from "@/contexts/Navbar/InventoryContext";

type Props = {
  activeLootBag: GroundLoot | null;
  currentLocationId: string | null;
  collectAll: ReturnType<typeof useGroundItems>["collectAll"];
  removeGroundItem: ReturnType<typeof useGroundItems>["removeItem"];
  addItem: ReturnType<typeof useInventory>["addItem"];
  setActiveLootBag: Dispatch<SetStateAction<GroundLoot | null>>;
};

/**
 * Modal do saco de loot aberto pelo jogador. Fica fora do `SceneBase` porque
 * a cena é quem sabe qual saco está sob o personagem, mas as duas ações
 * (pegar tudo / pegar um) vivem aqui junto do controle do modal.
 */
export function ExploreLootBagOverlay({
  activeLootBag,
  currentLocationId,
  collectAll,
  removeGroundItem,
  addItem,
  setActiveLootBag,
}: Props) {
  if (!activeLootBag || !currentLocationId) return null;

  return (
    <LootBagModal
      isOpen={!!activeLootBag}
      items={activeLootBag.items}
      onCollectAll={() => {
        if (!activeLootBag || !currentLocationId) return;
        const collected = collectAll(
          currentLocationId,
          activeLootBag.x,
          activeLootBag.y,
        );
        for (const item of collected) {
          addItem({ id: item.id, qty: item.qty }, { showToast: true });
        }
        setActiveLootBag(null);
      }}
      onCollectOne={() => {
        if (!activeLootBag || !currentLocationId) return;
        const first = activeLootBag.items[0];
        if (!first) return;
        addItem({ id: first.id, qty: 1 }, { showToast: true });
        removeGroundItem(
          currentLocationId,
          activeLootBag.x,
          activeLootBag.y,
          first.id,
        );
        setActiveLootBag((prev) => {
          if (!prev) return null;
          const next = prev.items
            .map((i) => (i.id === first.id ? { ...i, qty: i.qty - 1 } : i))
            .filter((i) => i.qty > 0);
          if (next.length === 0) return null;
          return { ...prev, items: next };
        });
      }}
      onClose={() => setActiveLootBag(null)}
    />
  );
}
