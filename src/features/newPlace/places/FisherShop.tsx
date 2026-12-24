import { useMemo, useState } from "react";

import { useInventory } from "@/contexts/Navbar/InventoryContext";

import { ShopPanel, type ShopEntry } from "@/components/Game/Shop";
import { useShopPurchase } from "@/hooks/shop/useShopPurchase";

import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import { jaxDialogue } from "@/data/dialogues/bocaina/jax";
import { ITEMS } from "@/data/items";
import { BAIT_EFFECTS, isBaitId } from "@/data/professions/baits";
import type { NewPlace } from "@/data/scene/newPlaces";
import { BAIT_PRICES } from "@/data/shops/baits";
import { npcPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

/** Da mais barata à mais cara, com o pão (só peixe) antes de todas. */
const BAITS_FOR_SALE = Object.keys(BAIT_PRICES)
  .filter(isBaitId)
  .sort((a, b) => BAIT_PRICES[a] - BAIT_PRICES[b]);

/** Loja do Jax, o Pescador (issue #138). */
export function FisherShopPlace({ place }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const { items } = useInventory();
  const { coins, buyItem } = useShopPurchase();

  const npcs = useMemo(
    () => [
      createNpc(npcPath("/jax/default.webp"), 8, 7, {
        id: "jax",
        interaction: (dialogueSystem) =>
          dialogueSystem.start(jaxDialogue, () => setIsOpen(true)),
      }),
    ],
    [],
  );

  const entries = BAITS_FOR_SALE.map<ShopEntry>((id) => {
    const { kind, quality } = BAIT_EFFECTS[id];
    const owned = items.find((item) => item.id === id)?.qty ?? 0;
    return {
      id,
      name: ITEMS[id].name,
      image: ITEMS[id].image,
      description: ITEMS[id].description,
      note:
        (kind === "battle" ? "★".repeat(quality) : "Só peixe") +
        (owned > 0 ? ` · tem ${owned}` : ""),
      price: BAIT_PRICES[id],
      disabled: coins < BAIT_PRICES[id],
    };
  });

  return (
    <NewPlaceScene place={place} npcs={npcs}>
      {isOpen && (
        <ShopPanel
          title="Iscas do Jax"
          subtitle="Quanto mais estrelas, mais forte o monstro que morde."
          coins={coins}
          entries={entries}
          actionLabel="Comprar"
          emptyText="O balde está vazio."
          onSelect={(id) => {
            if (isBaitId(id)) buyItem(id, BAIT_PRICES[id]);
          }}
          onClose={() => setIsOpen(false)}
        />
      )}
    </NewPlaceScene>
  );
}
