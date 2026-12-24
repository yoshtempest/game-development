import { useState } from "react";

import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";

import { ShopPanel, type ShopEntry } from "@/components/Game/Shop";

import {
  getCardEnchantPrice,
  getCardEnchantStats,
} from "@/gameRules/battle/equipment/enchantments/cardEnchant";
import { getEquipmentById } from "@/data/equipment";
import { EQUIPMENT_SLOTS } from "@/data/equipment/definitions";
import { ITEMS } from "@/data/items";
import { NPC_CARDS, getCardNpcType, type NpcCard } from "@/data/npc/cards";
import { getStatLabel } from "@/utils/equipment/statLabels";
import { SLOT_ICONS } from "@/utils/equipment/equipmentMenu";

type Props = {
  onClose: () => void;
};

function describe(card: NpcCard | undefined): string {
  if (!card) return "Sem carta";
  return Object.entries(getCardEnchantStats(card))
    .map(([stat, value]) => `+${value} ${getStatLabel(stat)}`)
    .join(", ");
}

/** Balcão do encantador: escolhe a peça equipada e depois a carta (issue #56). */
export function CardEnchanter({ onClose }: Props) {
  const { player } = usePlayer();
  const { character } = player;
  const { items, removeItem } = useInventory();
  const { getEquippedInfo, getEquippedAccessories, enchantWithCard } =
    useEquipment();
  const { progress, addCoins } = useCharacterProgress();
  const { playSound } = useSoundEffects();
  const [target, setTarget] = useState<EquipmentId | null>(null);
  const coins = progress[character]?.coins ?? 0;

  const equipped = [
    ...EQUIPMENT_SLOTS.filter((slot) => slot !== "pet").map((slot) =>
      getEquippedInfo(character, slot),
    ),
    ...getEquippedAccessories(character),
  ].filter((info) => info !== null);

  if (target === null) {
    const entries = equipped.flatMap<ShopEntry>((info) => {
      const item = getEquipmentById(info.id);
      if (!item) return [];
      const card = info.card ? NPC_CARDS[info.card] : undefined;
      return [
        {
          id: info.id,
          name: item.name,
          image: SLOT_ICONS[item.slot],
          note: card?.name,
          description: describe(card),
        },
      ];
    });
    return (
      <ShopPanel
        key="items"
        title="Encantar equipamento"
        subtitle="Escolha a peça equipada que vai receber a carta."
        coins={coins}
        entries={entries}
        actionLabel="Escolher"
        emptyText="Você não tem nada equipado."
        onSelect={(id) => {
          const item = getEquipmentById(id);
          if (item) setTarget(item.id);
        }}
        onClose={onClose}
      />
    );
  }

  const cards = items.flatMap(({ id, qty }) => {
    const card = NPC_CARDS[getCardNpcType(id) ?? ""];
    // Carta que só dá moeda não tem o que passar para a peça.
    if (!card || Object.keys(getCardEnchantStats(card)).length === 0) return [];
    return [{ id, qty: qty ?? 1, card, price: getCardEnchantPrice(card) }];
  });

  function enchant(cardId: string) {
    const choice = cards.find(({ id }) => id === cardId);
    if (!choice || !target || coins < choice.price) return;
    if (!enchantWithCard(character, target, choice.card.npcType)) return;
    removeItem(choice.id, 1);
    addCoins(character, -choice.price);
    playSound("equip");
    setTarget(null);
  }

  return (
    <ShopPanel
      key="cards"
      title={getEquipmentById(target)?.name ?? "Encantar"}
      subtitle="A carta é queimada. Se já estiver em outra peça, sai de lá."
      coins={coins}
      entries={cards.map<ShopEntry>(({ id, qty, card, price }) => ({
        id,
        name: card.name,
        image: ITEMS[id].image,
        note: `x${qty}`,
        description: describe(card),
        price,
        disabled: coins < price,
      }))}
      actionLabel="Encantar"
      emptyText="Nenhuma carta na mochila. Inimigos derrotados às vezes deixam uma."
      onSelect={enchant}
      onClose={() => setTarget(null)}
    />
  );
}
