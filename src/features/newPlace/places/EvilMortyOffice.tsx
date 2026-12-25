import { useMemo, useState } from "react";

import { useFlags } from "@/contexts/FlagContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import { BabidiCell } from "@/components/Game/Scenes/NewPlace/BabidiCell";

import { useCrowFeather } from "@/hooks/scene/newPlace/useCrowFeather";
import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import {
  babidiFreed,
  evilMortyDialogue,
  evilMortyRematch,
} from "@/data/dialogues/citadel";
import { QUESTS } from "@/data/quests";
import {
  BABIDI_CELL,
  EVIL_MORTY_BATTLE_ROUTE,
  RESCUE_QUEST,
} from "@/data/scene/citadel";
import type { NewPlace } from "@/data/scene/newPlaces";
import { npcPath, playerPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

const EVIL_MORTY_NAME = { evilMorty: "Evil Morty" };
const WITH_BABIDI = { ...EVIL_MORTY_NAME, babidi: "Babidi" };

/** Gabinete do Evil Morty: vencê-lo abre a cela e desbloqueia o Babidi. */
export function EvilMortyOfficePlace({ place }: Props) {
  const { hasFlag, setFlag } = useFlags();
  const { quests, addQuest, updateProgress } = useQuests();
  const { navigateWithFade } = useTransitionCtx();
  const [popup, setPopup] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const feather = useCrowFeather(place.path, setPopup);

  const isBeaten = hasFlag("evilMorty");
  const quest = quests.find(({ id }) => id === RESCUE_QUEST);
  const hasQuest = quest !== undefined;
  const isFreed = quest?.completed === true;

  const npcs = useMemo(
    () => [
      createNpc(npcPath("/evilMorty/default.webp"), 8, 7, {
        id: "evilMorty",
        interaction: (dialogueSystem) => {
          if (isBeaten)
            dialogueSystem.start(evilMortyRematch, () => setIsAsking(true));
          else
            dialogueSystem.start(evilMortyDialogue, () =>
              navigateWithFade(EVIL_MORTY_BATTLE_ROUTE),
            );
        },
      }),
      createNpc(
        playerPath("/babidi/movement/down.webp"),
        BABIDI_CELL.x,
        BABIDI_CELL.y,
        {
          id: "babidi",
          // Solto, ele só some: tirá-lo da lista mudaria o mapa e devolveria
          // o jogador à entrada.
          hidden: isFreed,
          interaction: isFreed
            ? undefined
            : (dialogueSystem) => {
                if (!isBeaten) {
                  setPopup("A cela está trancada. A chave está com o Evil Morty.");
                  return;
                }
                dialogueSystem.start(babidiFreed, () => {
                  // Quem veio direto, sem falar com o Rick, também salvou.
                  if (!hasQuest) addQuest(QUESTS[RESCUE_QUEST]);
                  updateProgress(RESCUE_QUEST, 1);
                  setFlag("babidiUnlocked");
                });
              },
        },
      ),
    ],
    [
      isBeaten,
      isFreed,
      hasQuest,
      addQuest,
      updateProgress,
      setFlag,
      navigateWithFade,
    ],
  );

  return (
    <NewPlaceScene
      place={place}
      npcs={npcs}
      npcNames={isFreed ? EVIL_MORTY_NAME : WITH_BABIDI}
      interactions={feather.interactions}
      interactionLabels={feather.interactionLabels}
      popup={popup}
      setPopup={setPopup}
      renderWorld={(tileSize) => (
        <>
          <BabidiCell {...BABIDI_CELL} tileSize={tileSize} isOpen={isFreed} />
          {feather.render?.(tileSize)}
        </>
      )}
    >
      {isAsking && (
        <ChoiceBox
          prompt="Lutar com o Evil Morty de novo?"
          options={["Lutar", "Agora não"]}
          onSelect={(index) => {
            setIsAsking(false);
            if (index === 0) navigateWithFade(EVIL_MORTY_BATTLE_ROUTE);
          }}
        />
      )}
    </NewPlaceScene>
  );
}
