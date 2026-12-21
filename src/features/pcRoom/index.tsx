import { itemPath } from "@/utils/paths";
import { useMemo } from "react";

import { SceneBase } from "@/components/Game/Scenes/Base";
import { PCROOM_SCENES } from "@/scenes/pcroom";
import { sceneBackgrounds } from "@/data/scene/background";

import { useJandersonExit } from "./useJandersonExit";
import { buildPcRoomSceneWithJanderson } from "./sceneWithJanderson";
import { usePcRoomInteractions } from "./usePcRoomInteractions";
import { PcRoomOverlays } from "./components/PcRoomOverlays";

type Props = {
  sceneId: SceneId;
};

export function PcRoomScene({ sceneId }: Props) {
  const scene = PCROOM_SCENES[sceneId];
  const {
    popup,
    setPopup,
    interactions,
    gotKey,
    audioOverride,
    showClassModal,
    setShowClassModal,
    classes,
    selectedIndex,
    activateIndex,
    giveQuest,
    progressQuest,
    addItem,
    imageSrc,
    imageMessage,
    imageName,
    closeImage,
    messageCardConfig,
    closeMessageCard,
  } = usePcRoomInteractions();

  // ── Saída do Janderson ──
  // Ele só sai andando enquanto o jogador está escolhendo a classe depois do
  // diálogo; fora disso volta a ficar parado no tile original.
  const isClassScene = sceneId === "one";
  const janderson = useJandersonExit(showClassModal && isClassScene);

  const sceneWithJanderson = useMemo(
    () =>
      buildPcRoomSceneWithJanderson(scene, isClassScene, {
        id: janderson.id,
        src: janderson.src,
        gridX: janderson.gridX,
        gridY: janderson.gridY,
        direction: janderson.direction,
        moveMs: janderson.moveMs,
      }),
    [
      scene,
      isClassScene,
      janderson.id,
      janderson.src,
      janderson.gridX,
      janderson.gridY,
      janderson.direction,
      janderson.moveMs,
    ],
  );

  if (!sceneWithJanderson) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <>
      <SceneBase
        scene={sceneWithJanderson}
        background={sceneBackgrounds.PcsRoom}
        audioOverride={audioOverride}
        interactions={interactions}
        itemPickupTiles={[
          {
            x: 10.6,
            y: 6.5,
            size: 0.5,
            visible: !gotKey,
            image: itemPath("desired_gear.webp"),
          },
        ]}
        popup={popup}
        setPopup={setPopup}
        // equivalente ao onFinish antigo
        onFinishExtra={() => ({
          setShowClassModal,
          progressQuest,
          giveQuest,
          addItem,
        })}
      />

      <PcRoomOverlays
        showClassModal={showClassModal}
        classes={classes}
        selectedIndex={selectedIndex}
        activateIndex={activateIndex}
        popup={popup}
        image={
          imageSrc
            ? { src: imageSrc, message: imageMessage, name: imageName }
            : null
        }
        onCloseImage={closeImage}
        messageCardConfig={messageCardConfig}
        onCloseMessageCard={closeMessageCard}
      />
    </>
  );
}
