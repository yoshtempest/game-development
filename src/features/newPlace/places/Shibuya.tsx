import { useEffect, useMemo, useState } from "react";

import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useFlags } from "@/contexts/FlagContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import { ShopPanel } from "@/components/Game/Shop";
import { useMahoragaEncounter } from "@/hooks/events/useMahoragaEncounter";

import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import {
  DHARMA_SPHERES_REQUIRED,
  countDharmaPieces,
} from "@/gameRules/battle/loot/mahoragaDrop";
import { defineDialogue } from "@/data/dialogues/defineDialogue";
import { getMegumiDialogue } from "@/data/dialogues/bocaina/megumi";
import { QUESTS } from "@/data/quests";
import type { NewPlace } from "@/data/scene/newPlaces";
import { SHADOW_SCROLL } from "@/data/shops/shadowScroll";
import { cutscenePath, npcPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

const SUKUNA_PORTRAIT = cutscenePath("firstCutscene/sukuna.webp");

const sukunaUnlockDialogue = defineDialogue([
  {
    src: SUKUNA_PORTRAIT,
    name: "Sukuna (20 Dedos)",
    message:
      "Com os 20 dedos absorvidos pela totalizadora, Shibuya inteira será meu altar.",
  },
  [
    "protagonista",
    "Natsuki emprestou sua energia nível 50 — vamos resolver isso numa Luta de Domínio!",
    "talking",
  ],
  {
    src: SUKUNA_PORTRAIT,
    name: "Sukuna (20 Dedos)",
    message: "Venha então, feiticeiro. Mostre-me seu Domínio!",
  },
]);

const sukunaRematchDialogue = defineDialogue([
  {
    src: SUKUNA_PORTRAIT,
    name: "Sukuna (20 Dedos)",
    message:
      "Você já subjugou meu domínio uma vez e conquistou Natsuki. Quer testar sua sorte de novo?",
  },
]);

/**
 * Shibuya (issues #444, #933): é aqui que o Mahoraga aparece à tarde, onde o
 * Megumi troca as peças do Dharma pelo pet, e onde acontece a luta de domínio
 * contra Sukuna (20 dedos) usando Natsuki Nv.50 para desbloqueá-lo.
 */
export function ShibuyaPlace({ place }: Props) {
  const { player } = usePlayer();
  const { hasFlag } = useFlags();
  const { quests, addQuest, updateProgress } = useQuests();
  const { items, removeItem } = useInventory();
  const { isPetOwned, addDrop } = useEquipment();
  const { progress, addCoins } = useCharacterProgress();
  const { navigateWithFade } = useTransitionCtx();
  const [isOpen, setIsOpen] = useState(false);
  const [sukunaRematchOpen, setSukunaRematchOpen] = useState(false);

  useMahoragaEncounter();

  const { character } = player;
  const coins = progress[character]?.coins ?? 0;
  const { spheres, wheels, isComplete } = countDharmaPieces(items);
  const isOwned = isPetOwned(character, SHADOW_SCROLL.petId);
  const natsukiUnlocked = hasFlag("natsukiUnlocked");
  const natsukiQuest = quests.find(({ id }) => id === "unlock_natsuki");

  useEffect(() => {
    if (natsukiUnlocked && natsukiQuest && !natsukiQuest.completed) {
      updateProgress("unlock_natsuki", 1);
    }
  }, [natsukiUnlocked, natsukiQuest, updateProgress]);

  const startSukunaFight = () => {
    if (!natsukiQuest && !natsukiUnlocked) {
      addQuest(QUESTS.unlock_natsuki);
    }
    navigateWithFade("/battle/sukuna", {
      state: {
        npcLevel: 50,
        guestCharacter: "natsuki",
        guestLevel: 50,
      },
    });
  };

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
      createNpc(SUKUNA_PORTRAIT, 12, 6, {
        id: "sukuna",
        interaction: (dialogueSystem) => {
          if (natsukiUnlocked) {
            dialogueSystem.start(sukunaRematchDialogue, () =>
              setSukunaRematchOpen(true),
            );
            return;
          }
          dialogueSystem.start(sukunaUnlockDialogue, startSukunaFight);
        },
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isComplete, isOwned, natsukiUnlocked, natsukiQuest],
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
    <NewPlaceScene
      place={place}
      npcs={npcs}
      npcNames={{ megumi: "Megumi", sukuna: "Sukuna (20 Dedos)" }}
    >
      {sukunaRematchOpen && (
        <ChoiceBox
          prompt="Enfrentar Sukuna (20 Dedos) novamente como Natsuki Nv.50?"
          options={["Lutar", "Agora não"]}
          onSelect={(index) => {
            setSukunaRematchOpen(false);
            if (index === 0) startSukunaFight();
          }}
        />
      )}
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
