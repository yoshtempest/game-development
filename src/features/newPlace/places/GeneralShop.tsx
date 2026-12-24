import { useMemo, useState } from "react";

import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";

import { ShopPanel, type ShopEntry } from "@/components/Game/Shop";

import { CardEnchanter } from "./CardEnchanter";
import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import { getSellPrice } from "@/gameRules/shop/sellPrice";
import { enchanterDialogue } from "@/data/dialogues/bocaina/enchanter";
import { shopkeeperDialogue } from "@/data/dialogues/bocaina/shopkeeper";
import { ITEMS } from "@/data/items";
import type { NewPlace } from "@/data/scene/newPlaces";
import { npcPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

/**
 * Loja de Bocaina: compra itens do jogador por kwanzas (issue #144) e tem o
 * encantador, que gasta cartas em equipamento (issue #56).
 */
export function GeneralShopPlace({ place }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEnchanting, setIsEnchanting] = useState(false);
  const { player } = usePlayer();
  const { items, removeItem } = useInventory();
  const { progress, addCoins } = useCharacterProgress();
  const coins = progress[player.character]?.coins ?? 0;

  const npcs = useMemo(
    () => [
      createNpc(npcPath("/lojista/default.webp"), 8, 7, {
        id: "lojista",
        interaction: (dialogueSystem) =>
          dialogueSystem.start(shopkeeperDialogue, () => setIsOpen(true)),
      }),
      createNpc(npcPath("/encantador/default.webp"), 11, 7, {
        id: "encantador",
        interaction: (dialogueSystem) =>
          dialogueSystem.start(enchanterDialogue, () => setIsEnchanting(true)),
      }),
    ],
    [],
  );

  const forSale = items.flatMap((item) => {
    const price = getSellPrice(item.id);
    return price === null ? [] : [{ item, price }];
  });

  const entries = forSale.map<ShopEntry>(({ item, price }) => ({
    id: item.id,
    name: ITEMS[item.id].name,
    image: ITEMS[item.id].image,
    note: `x${item.qty ?? 1}`,
    price,
  }));

  function sell(id: string) {
    const sale = forSale.find(({ item }) => item.id === id);
    if (!sale) return;
    removeItem(sale.item.id, 1);
    addCoins(player.character, sale.price);
  }

  return (
    <NewPlaceScene place={place} npcs={npcs}>
      {isEnchanting && (
        <CardEnchanter onClose={() => setIsEnchanting(false)} />
      )}
      {isOpen && (
        <ShopPanel
          title="Loja de Bocaina"
          subtitle="Uma unidade por vez. Chave, mapa e teleporte ele não compra."
          coins={coins}
          entries={entries}
          actionLabel="Vender"
          emptyText="Você não tem nada que ele queira comprar."
          onSelect={sell}
          onClose={() => setIsOpen(false)}
        />
      )}
    </NewPlaceScene>
  );
}
