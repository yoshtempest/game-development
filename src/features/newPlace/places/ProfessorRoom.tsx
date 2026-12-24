import { useMemo, useRef, useState } from "react";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import { NapOverlay } from "@/components/Game/Scenes/NapOverlay";
import { useClassNap } from "@/hooks/scene/newPlace/useClassNap";

import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import {
  izelandiaGreeting,
  izelandiaLesson,
  izelandiaRunning,
} from "@/data/dialogues/professorRoom/izelandia";
import { INTERACTION_LABELS } from "@/data/messages";
import type { NewPlace } from "@/data/scene/newPlaces";
import {
  IZELANDIA_SPOT,
  PROFESSOR_ROOM_CHAIRS,
  PROFESSOR_ROOM_SOLIDS,
  PROFESSOR_ROOM_SPAWN,
} from "@/data/scene/professorRoom";
import { npcPath } from "@/utils/paths";
import type { DialogueSystem } from "@/utils/types/sceneHooks";

type Props = {
  place: NewPlace;
};

const CHAIR_LABELS = Object.fromEntries(
  PROFESSOR_ROOM_CHAIRS.map(({ x, y }) => [`${x},${y}`, INTERACTION_LABELS.SIT]),
);

/** Sala dos professores: a aula da Izelândia devolve o sono (issue #417). */
export function ProfessorRoomPlace({ place }: Props) {
  const [popup, setPopup] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [hasClass, setHasClass] = useState(false);
  const dialogueRef = useRef<DialogueSystem | null>(null);

  const { isNapping, sit } = useClassNap(() => {
    setHasClass(false);
    setPopup("Você dormiu a aula inteira. Sono recuperado!");
  });

  const npcs = useMemo(
    () => [
      createNpc(
        npcPath("/izelandia/default.webp"),
        IZELANDIA_SPOT.x,
        IZELANDIA_SPOT.y,
        {
          id: "izelandia",
          interaction: (dialogueSystem) => {
            dialogueRef.current = dialogueSystem;
            if (hasClass) dialogueSystem.start(izelandiaRunning);
            else dialogueSystem.start(izelandiaGreeting, () => setIsAsking(true));
          },
        },
      ),
    ],
    [hasClass],
  );

  const interactions = useMemo(
    () =>
      Object.fromEntries(
        PROFESSOR_ROOM_CHAIRS.map((chair) => [
          `${chair.x},${chair.y}`,
          () => {
            if (hasClass) sit(chair);
            else setPopup("A aula ainda não começou. Fale com a Izelândia.");
          },
        ]),
      ),
    [hasClass, sit],
  );

  return (
    <NewPlaceScene
      place={place}
      npcs={npcs}
      solids={PROFESSOR_ROOM_SOLIDS}
      spawn={PROFESSOR_ROOM_SPAWN}
      interactions={interactions}
      interactionLabels={CHAIR_LABELS}
      popup={popup}
      setPopup={setPopup}
    >
      {isAsking && (
        <ChoiceBox
          prompt="Começar a aula?"
          options={["Começar", "Agora não"]}
          onSelect={(index) => {
            setIsAsking(false);
            if (index !== 0) return;
            dialogueRef.current?.start(izelandiaLesson, () => setHasClass(true));
          }}
        />
      )}
      {isNapping && <NapOverlay />}
    </NewPlaceScene>
  );
}
