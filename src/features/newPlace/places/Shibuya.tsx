import { useMemo, useState } from "react";

import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";

import { ShopPanel } from "@/components/Game/Shop";
import { useMahoragaEncounter } from "@/hooks/events/useMahoragaEncounter";

import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import {
  DHARMA_SPHERES_REQUIRED,
  countDharmaPieces,
} from "@/gameRules/battle/loot/mahoragaDrop";
import { getMegumiDialogue } from "@/data/dialogues/bocaina/megumi";
import type { NewPlace } from "@/data/scene/newPlaces";
import { SHADOW_SCROLL } from "@/data/shops/shadowScroll";
import { npcPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

/**
 * Shibuya (issue #444): é aqui que o Mahoraga aparece à tarde, e onde o Megumi
 * troca as peças do Dharma pelo pet.
 */
export function ShibuyaPlace({ place }: Props) {
  const { player } = usePlayer();
  const { items, removeItem } = useInventory();
  const { isPetOwned, addDrop } = useEquipment();
  const { progress, addCoins } = useCharacterProgress();
  const [isOpen, setIsOpen] = useState(false);

  useMahoragaEncounter();

  const { character } = player;
  const coins = progress[character]?.coins ?? 0;
  const { spheres, wheels, isComplete } = countDharmaPieces(items);
  const isOwned = isPetOwned(character, SHADOW_SCROLL.petId);

  const npcs = useMemo(
    () => [
      createNpc(npcPath("/megumi/default.webp"), 8, 7, {
        id: "megumi",
        interaction: (dialogueSystem) =>
          dialogueSystem.start(
            getMegumiDialogue({ hasSet: isComplete, isOwned }),
            () => setIsOpen(!isOwned),
          ),
      }),
    ],
    [isComplete, isOwned],
  );

  function buyScroll() {
    if (!isComplete || isOwned || coins < SHADOW_SCROLL.price) return;
    removeItem("dharma_sphere", DHARMA_SPHERES_REQUIRED);
    removeItem("dharma_wheel", 1);
    addCoins(character, -SHADOW_SCROLL.price);
    addDrop(character, SHADOW_SCROLL.petId);
    setIsOpen(false);
  }

  return (
    <NewPlaceScene place={place} npcs={npcs}>
      {isOpen && (
        <ShopPanel
          title="Megumi"
          subtitle="As peças do Dharma são gastas no ritual."
          coins={coins}
          entries={[
            {
              id: SHADOW_SCROLL.petId,
              name: SHADOW_SCROLL.name,
              image: npcPath("/mahoraga/face.webp"),
              note: `Esferas ${spheres}/${DHARMA_SPHERES_REQUIRED} · Leme ${wheels}/1`,
              description:
                "A técnica das sombras: o Mahoraga passa a lutar do seu lado.",
              price: SHADOW_SCROLL.price,
              disabled: !isComplete || coins < SHADOW_SCROLL.price,
            },
          ]}
          actionLabel="Comprar"
          emptyText=""
          onSelect={buyScroll}
          onClose={() => setIsOpen(false)}
        />
      )}
    </NewPlaceScene>
  );
}
