import { useMemo, useState } from "react";
import { useLocation } from "react-router";

import { useFlags } from "@/contexts/FlagContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import Talking from "@/components/Game/Interactions/Talking";
import { SceneBase } from "@/components/Game/Scenes/Base";
import { PortalRoomWorld } from "@/components/Game/Scenes/PortalRoom";
import portalStyles from "@/components/Game/Scenes/PortalRoom/styles.module.css";

import { PORTAL_ROOM_SCENES } from "@/scenes/portalRoom";
import { createNpc } from "@/scenes/shared/factories";
import { PORTAL_ROOM_EXIT } from "@/scenes/portalRoom/one/position";
import {
  FOOTBALLCOURT_ROUTES,
  JOMASIO_ENTRANCE_ROUTES,
} from "@/scenes/shared/routes";
import {
  OTHER_SELF_BATTLE_ROUTE,
  OTHER_SELF_CHANCE,
  OTHER_SELF_LINES,
} from "@/data/dialogues/otherSelf";
import { INTERACTION_LABELS } from "@/data/messages";
import { getNewPlace } from "@/data/scene/newPlaces";
import { PORTAL_WORLDS, getPortalWorldRoute } from "@/data/scene/portalWorlds";
import { CAPSULE_CHARACTER, RICK_WORLD_ROUTE } from "@/data/scene/toxicWorld";
import { getMirrorPortrait } from "@/utils/npc/mirrorSprite";
import { playerPath } from "@/utils/paths";

type Twin = { gridX: number; gridY: number; line: number };

type Props = {
  sceneId: SceneId;
};

export function PortalRoomScene({ sceneId }: Props) {
  const scene = PORTAL_ROOM_SCENES[sceneId];

  const location = useLocation();
  const { player } = usePlayer();
  const { progress } = useCharacterProgress();
  const { hasFlag } = useFlags();
  const { playSound } = useSoundEffects();
  const { navigateWithFade } = useTransitionCtx();
  const [popup, setPopup] = useState<string | null>(null);
  /** Conversa com o "Eu" que saiu do portal, e em que fala ela está. */
  const [twin, setTwin] = useState<Twin | null>(null);

  const playerName = localStorage.getItem("playerName") || "Protagonista";
  const isBabidi = player.character === CAPSULE_CHARACTER;
  const playerLevel = progress[player.character]?.level ?? 1;

  // Save carregado dentro da sala não diz de onde o jogador veio. A entrada
  // sai do mapa depois do capítulo 1, então a volta precisa olhar a flag. Quem
  // volta de um mundo sairia de novo para ele: essa origem também não serve.
  const from = (location.state as { from?: string } | null)?.from;
  const exitRoute =
    from && !getNewPlace(from)
      ? from
      : hasFlag("chapterOne")
        ? FOOTBALLCOURT_ROUTES.ONE
        : JOMASIO_ENTRANCE_ROUTES.ONE;

  const twinX = twin?.gridX;
  const twinY = twin?.gridY;
  const sceneWithExit = useMemo(() => {
    if (!scene) return undefined;
    const npcs =
      twinX === undefined || twinY === undefined
        ? []
        : [
            createNpc(
              playerPath(`/${player.character}/movement/down.webp`),
              twinX,
              twinY,
              { id: "otherSelf" },
            ),
          ];
    return {
      ...scene,
      npcs,
      tiles: [{ ...PORTAL_ROOM_EXIT, route: exitRoute }],
    };
  }, [scene, exitRoute, twinX, twinY, player.character]);

  const twinLine = twin ? OTHER_SELF_LINES[twin.line] : undefined;

  /** Fecha o aviso aberto; com o "Eu" em cena, passa para a próxima fala. */
  function handlePopup(message: string | null) {
    if (!twin || message !== null) {
      setPopup(message);
      return;
    }
    const nextLine = twin.line + 1;
    if (OTHER_SELF_LINES[nextLine]) {
      setTwin({ ...twin, line: nextLine });
      return;
    }
    navigateWithFade(OTHER_SELF_BATTLE_ROUTE, {
      state: { npcLevel: playerLevel },
    });
  }

  const interactions = useMemo(
    () =>
      Object.fromEntries(
        PORTAL_WORLDS.map((world) => [
          `${world.gridX},${world.gridY}`,
          () => {
            if (playerLevel < world.minLevel) {
              setPopup(
                `O portal para ${world.name} te empurra de volta. Volte no nível ${world.minLevel}.`,
              );
              return;
            }
            playSound("openPortal");
            if (Math.random() < OTHER_SELF_CHANCE) {
              setTwin({ gridX: world.gridX, gridY: world.gridY, line: 0 });
              return;
            }
            // O Babidi entra pela história do Rick Tóxico (issue #457); os
            // outros continuam caindo direto na luta.
            navigateWithFade(
              world.id === "toxic" && isBabidi
                ? RICK_WORLD_ROUTE
                : getPortalWorldRoute(world.id),
            );
          },
        ]),
      ),
    [playerLevel, isBabidi, playSound, navigateWithFade],
  );

  const interactionLabels = useMemo(
    () =>
      Object.fromEntries(
        PORTAL_WORLDS.map(({ gridX, gridY }) => [
          `${gridX},${gridY}`,
          INTERACTION_LABELS.ENTER_PORTAL,
        ]),
      ),
    [],
  );

  if (!sceneWithExit) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <>
      <SceneBase
        scene={sceneWithExit}
        className={portalStyles.void}
        interactions={interactions}
        interactionLabels={interactionLabels}
        popup={twinLine?.[1] ?? popup}
        setPopup={handlePopup}
        renderWorld={(tileSize) => (
          <PortalRoomWorld playerLevel={playerLevel} tileSize={tileSize} />
        )}
      />

      {twinLine ? (
        <Talking
          key={twin?.line}
          name={twinLine[0] ? "Eu" : playerName}
          message={twinLine[1]}
          src={getMirrorPortrait(player.character)}
        />
      ) : (
        popup && <Talking name="Sistema" message={popup} />
      )}
    </>
  );
}
