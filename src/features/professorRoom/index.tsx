import { useMemo, useRef, useState } from "react";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import Talking from "@/components/Game/Interactions/Talking";
import { SceneBase } from "@/components/Game/Scenes/Base";
import { NapOverlay } from "@/components/Game/Scenes/NapOverlay";

import { useClassNap } from "@/hooks/scene/useClassNap";

import { PROFESSOR_ROOM_SCENES } from "@/scenes/professorRoom";
import {
  PROFESSOR_ROOM_CHAIR_LABELS,
  createProfessorRoom,
} from "@/interactions/professorRoom";
import {
  izelandiaGreeting,
  izelandiaLesson,
  izelandiaRunning,
} from "@/data/dialogues/professorRoom/izelandia";
import type { DialogueSystem } from "@/utils/types/sceneHooks";

type Props = {
  sceneId: SceneId;
};

/** Sala dos professores: a aula da Izelândia devolve o sono (issue #417). */
export function ProfessorRoomScene({ sceneId }: Props) {
  const scene = PROFESSOR_ROOM_SCENES[sceneId];
  const [popup, setPopup] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [hasClass, setHasClass] = useState(false);
  const dialogueRef = useRef<DialogueSystem | null>(null);

  const { isNapping, sit } = useClassNap(() => {
    setHasClass(false);
    setPopup("Você dormiu a aula inteira. Sono recuperado!");
  });

  const interactions = useMemo(
    () =>
      createProfessorRoom({
        hasClass,
        sit,
        setPopup,
      }),
    [hasClass, sit],
  );

  const sceneWithIzelandia = useMemo(() => {
    if (!scene) return null;
    return {
      ...scene,
      npcs: (scene.npcs ?? []).map((npc) =>
        npc.id === "izelandia"
          ? {
              ...npc,
              interaction: (dialogueSystem: DialogueSystem) => {
                dialogueRef.current = dialogueSystem;
                if (hasClass) dialogueSystem.start(izelandiaRunning);
                else
                  dialogueSystem.start(izelandiaGreeting, () =>
                    setIsAsking(true),
                  );
              },
            }
          : npc,
      ),
    };
  }, [scene, hasClass]);

  if (!scene || !sceneWithIzelandia) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <>
      <SceneBase
        scene={sceneWithIzelandia}
        background={scene.background}
        interactions={interactions}
        interactionLabels={PROFESSOR_ROOM_CHAIR_LABELS}
        popup={popup}
        setPopup={setPopup}
      />

      {popup && <Talking name="Sistema" message={popup} />}

      {isAsking && (
        <ChoiceBox
          prompt="Começar a aula?"
          options={["Começar", "Agora não"]}
          onSelect={(index) => {
            setIsAsking(false);
            if (index !== 0) return;
            dialogueRef.current?.start(izelandiaLesson, () =>
              setHasClass(true),
            );
          }}
        />
      )}

      {isNapping && <NapOverlay />}
    </>
  );
}
