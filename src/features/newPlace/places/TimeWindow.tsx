import { useMemo } from "react";

import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { usePlayer } from "@/contexts/PlayerContext";

import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import {
  crowsAskFeathers,
  crowsChat,
  crowsJoin,
  getCrowsWaiting,
} from "@/data/dialogues/citadel";
import { QUESTS } from "@/data/quests";
import { CROWS_PET, CROWS_QUEST } from "@/data/scene/citadel";
import type { NewPlace } from "@/data/scene/newPlaces";
import { npcPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

const NAMES = { crows: "Dois corvos" };

/**
 * Janela do Tempo: os dois corvos pedem as penas e viram montaria. O pet é de
 * cada personagem, então, com a missão feita, eles se juntam a quem voltar aqui.
 */
export function TimeWindowPlace({ place }: Props) {
  const { player } = usePlayer();
  const { quests, addQuest } = useQuests();
  const { isPetOwned, addDrop } = useEquipment();

  const { character } = player;
  const quest = quests.find(({ id }) => id === CROWS_QUEST);
  const hasQuest = quest !== undefined;
  const isDone = quest?.completed === true;
  const found = quest?.progress ?? 0;
  const isOwned = isPetOwned(character, CROWS_PET);

  const npcs = useMemo(
    () => [
      createNpc(npcPath("/crows/default.webp"), 8, 7, {
        id: "crows",
        interaction: (dialogueSystem) => {
          if (!hasQuest)
            dialogueSystem.start(crowsAskFeathers, () =>
              addQuest(QUESTS[CROWS_QUEST]),
            );
          else if (!isDone) dialogueSystem.start(getCrowsWaiting(found));
          else if (isOwned) dialogueSystem.start(crowsChat);
          else
            dialogueSystem.start(crowsJoin, () =>
              addDrop(character, CROWS_PET),
            );
        },
      }),
    ],
    [hasQuest, isDone, isOwned, found, character, addQuest, addDrop],
  );

  return <NewPlaceScene place={place} npcs={npcs} npcNames={NAMES} />;
}
