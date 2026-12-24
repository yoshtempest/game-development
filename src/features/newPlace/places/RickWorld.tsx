import { useMemo } from "react";

import { useQuests } from "@/contexts/Navbar/QuestContext";
import { usePlayer } from "@/contexts/PlayerContext";

import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import {
  rickGivesQuest,
  rickNeedsBabidi,
  rickThanks,
  rickWaiting,
} from "@/data/dialogues/toxicWorld";
import { QUESTS } from "@/data/quests";
import type { NewPlace } from "@/data/scene/newPlaces";
import { CAPSULE_CHARACTER, CAPSULE_QUEST } from "@/data/scene/toxicWorld";
import { npcPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

/** Mundo dos Ricks: um deles passa a missão da cápsula (issue #457). */
export function RickWorldPlace({ place }: Props) {
  const { player } = usePlayer();
  const { quests, addQuest } = useQuests();
  const quest = quests.find(({ id }) => id === CAPSULE_QUEST);
  const status = quest?.completed ? "done" : quest ? "active" : "new";
  const isBabidi = player.character === CAPSULE_CHARACTER;

  const npcs = useMemo(
    () => [
      createNpc(npcPath("/rick/default.webp"), 8, 7, {
        id: "rickQualquer",
        interaction: (dialogueSystem) => {
          if (status === "done") dialogueSystem.start(rickThanks);
          else if (!isBabidi) dialogueSystem.start(rickNeedsBabidi);
          else if (status === "active") dialogueSystem.start(rickWaiting);
          else
            dialogueSystem.start(rickGivesQuest, () =>
              addQuest(QUESTS[CAPSULE_QUEST]),
            );
        },
      }),
    ],
    [status, isBabidi, addQuest],
  );

  return <NewPlaceScene place={place} npcs={npcs} />;
}
