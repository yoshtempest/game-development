import { useMemo, useState } from "react";

import { useQuests } from "@/contexts/Navbar/QuestContext";
import { usePlayer } from "@/contexts/PlayerContext";

import { useCrowFeather } from "@/hooks/scene/newPlace/useCrowFeather";
import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import { getRickTalk } from "@/gameRules/quests/citadel";
import {
  citadelCatDialogue,
  rickAsksRescue,
  rickAsksRescueToBabidi,
  rickRescueWaiting,
} from "@/data/dialogues/citadel";
import {
  rickGivesQuest,
  rickNeedsBabidi,
  rickThanks,
  rickWaiting,
} from "@/data/dialogues/toxicWorld";
import { QUESTS } from "@/data/quests";
import { RESCUE_QUEST } from "@/data/scene/citadel";
import type { NewPlace } from "@/data/scene/newPlaces";
import { CAPSULE_CHARACTER, CAPSULE_QUEST } from "@/data/scene/toxicWorld";
import { npcPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

const NAMES = { rickQualquer: "Um Rick qualquer", gatoFalante: "Gato Falante" };

/**
 * Praça da Cidadela (issue #222). Um Rick passa o resgate do Babidi e, com ele
 * no grupo, a missão da cápsula (issue #457).
 */
export function RickWorldPlace({ place }: Props) {
  const { player } = usePlayer();
  const { quests, addQuest } = useQuests();
  const [popup, setPopup] = useState<string | null>(null);
  const feather = useCrowFeather(place.path, setPopup);

  const isBabidi = player.character === CAPSULE_CHARACTER;
  const talk = getRickTalk({
    rescue: quests.find(({ id }) => id === RESCUE_QUEST),
    capsule: quests.find(({ id }) => id === CAPSULE_QUEST),
    isBabidi,
  });

  const npcs = useMemo(
    () => [
      createNpc(npcPath("/rick/default.webp"), 6, 7, {
        id: "rickQualquer",
        interaction: (dialogueSystem) => {
          switch (talk) {
            case "askRescue":
              dialogueSystem.start(
                isBabidi ? rickAsksRescueToBabidi : rickAsksRescue,
                () => addQuest(QUESTS[RESCUE_QUEST]),
              );
              return;
            case "askCapsule":
              dialogueSystem.start(rickGivesQuest, () =>
                addQuest(QUESTS[CAPSULE_QUEST]),
              );
              return;
            case "rescueWaiting":
              dialogueSystem.start(rickRescueWaiting);
              return;
            case "needsBabidi":
              dialogueSystem.start(rickNeedsBabidi);
              return;
            case "capsuleWaiting":
              dialogueSystem.start(rickWaiting);
              return;
            case "capsuleThanks":
              dialogueSystem.start(rickThanks);
          }
        },
      }),
      createNpc(npcPath("/talkingCat/default.webp"), 11, 7, {
        id: "gatoFalante",
        interaction: (dialogueSystem) =>
          dialogueSystem.start(citadelCatDialogue),
      }),
    ],
    [talk, isBabidi, addQuest],
  );

  return (
    <NewPlaceScene
      place={place}
      npcs={npcs}
      npcNames={NAMES}
      interactions={feather.interactions}
      interactionLabels={feather.interactionLabels}
      popup={popup}
      setPopup={setPopup}
      renderWorld={feather.render ?? undefined}
    />
  );
}
