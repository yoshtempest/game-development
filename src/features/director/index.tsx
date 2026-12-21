import { useMemo, useEffect } from "react";

import { SceneBase } from "@/components/Game/Scenes/Base";
import { DIRECTOR_SCENES } from "@/scenes/director";
import { getDirectorDialogue } from "@/scenes/director/one/dialogue";
import { sceneBackgrounds } from "@/data/scene/background";
import { keyPath } from "@/utils/paths";
import { SISTEMA_SPRITE, useSystemTeleport } from "./useSystemTeleport";
import { DirectorOverlays } from "./DirectorOverlays";
import { useDirectorInteractions } from "./useDirectorInteractions";

type Props = {
  sceneId: SceneId;
};

export function DirectorScene({ sceneId }: Props) {
  const scene = DIRECTOR_SCENES[sceneId];
  const {
    popup,
    setPopup,
    interactions,
    gotKey,
    imageSrc,
    imageMessage,
    imageName,
    closeImage,
    messageCardConfig,
    closeMessageCard,
  } = useDirectorInteractions();

  // ── Teleport do System ──
  // Só a cela tem o NPC — na sala do diretor `npcs` é vazio, então o efeito
  // simplesmente não aparece lá. `appear`/`leave` saem estáveis do hook, o que
  // mantém o array de diálogo e o efeito de montagem abaixo também estáveis.
  const isCel = sceneId === "one";
  const {
    src: systemSrc,
    className: systemClassName,
    hidden: systemHidden,
    appear: systemAppear,
    leave: systemLeave,
  } = useSystemTeleport();

  const dialogues = useMemo(
    () => getDirectorDialogue(systemLeave),
    [systemLeave],
  );

  // Ele começa fora do mapa e se materializa assim que a cena monta, junto com
  // o `autoStartDialogue` da cena.
  useEffect(() => {
    if (!isCel) return;
    systemAppear();
  }, [isCel, systemAppear]);

  const sceneWithSystem = useMemo(() => {
    if (!scene) return null;
    if (!isCel) return scene;

    return {
      ...scene,
      // `dialogueData` sai do `SceneConfig`: a última fala carrega o
      // `onConfirm` que faz o System piscar fora.
      dialogueData: dialogues,
      npcs: (scene.npcs ?? []).map((npc) =>
        npc.src === SISTEMA_SPRITE
          ? {
              ...npc,
              src: systemSrc,
              className: systemClassName,
              hidden: systemHidden,
            }
          : npc,
      ),
    };
  }, [scene, isCel, dialogues, systemSrc, systemClassName, systemHidden]);

  if (!sceneWithSystem) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <>
      <SceneBase
        scene={sceneWithSystem}
        background={sceneBackgrounds.Director}
        interactions={interactions}
        itemPickupTiles={[
          {
            x: 18.4,
            y: 5,
            height: 2,
            visible: !gotKey,
            image: keyPath("director.webp"),
          },
        ]}
        popup={popup}
        setPopup={setPopup}
      />

      <DirectorOverlays
        popup={popup}
        imageSrc={imageSrc}
        imageMessage={imageMessage}
        imageName={imageName}
        messageCardConfig={messageCardConfig}
        onCloseImage={closeImage}
        onCloseMessageCard={closeMessageCard}
      />
    </>
  );
}
