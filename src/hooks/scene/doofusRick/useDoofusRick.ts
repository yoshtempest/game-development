import { useCallback, useMemo, useState } from "react";
import { useLocation } from "react-router";

import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { doofusRickDialogue } from "@/data/dialogues/doofusRick";

import { PORTAL_ROOM_ROUTES } from "@/scenes/shared/routes";
import { npcPath } from "@/utils/paths";
import type { SceneNPCData } from "@/utils/types/maps/exploreScene";
import type { DialogueSystem } from "@/utils/types/sceneHooks";
import { usePortalEntry } from "./usePortalEntry";

export type DoofusRickSpot = {
  gridX: number;
  gridY: number;
};

/**
 * Doofus Rick "anda" pela região (issue #445): a cada montagem da cena ele
 * aparece num dos pontos candidatos, sorteado uma vez no inicializador do
 * `useState` — sortear no render faria ele pular de tile a cada re-render.
 * Não é persistido de propósito: voltar à cena é o que o faz mudar de lugar.
 *
 * Sem pontos candidatos ele não aparece (`null`), em vez de nascer num tile
 * arbitrário que pode ser parede.
 *
 * No fim da conversa ele abre um portal ao lado, o jogador entra e só então a
 * rota muda para a sala dos portais (`usePortalEntry`).
 */
export function useDoofusRick(
  spots: readonly DoofusRickSpot[],
  scene: SceneConfig | undefined,
) {
  const { pathname } = useLocation();
  const { navigateWithFade } = useTransitionCtx();
  const [spot] = useState<DoofusRickSpot | null>(
    () => spots[Math.floor(Math.random() * spots.length)] ?? null,
  );

  const { portal, phase, openPortal } = usePortalEntry({
    scene,
    onEntered: () =>
      navigateWithFade(PORTAL_ROOM_ROUTES.ONE, { state: { from: pathname } }),
  });

  const talk = useCallback(
    (dialogueSystem: DialogueSystem) => {
      if (!spot) return;
      dialogueSystem.start(doofusRickDialogue, () =>
        openPortal({ x: spot.gridX, y: spot.gridY }),
      );
    },
    [spot, openPortal],
  );

  const isPortalOpen = portal !== null;

  const doofusRickNpc = useMemo<SceneNPCData | null>(
    () =>
      spot
        ? {
            id: "doofusRick",
            gridX: spot.gridX,
            gridY: spot.gridY,
            src: npcPath("/doofusRick/default.webp"),
            // Com o portal aberto a conversa já acabou.
            interaction: isPortalOpen ? undefined : talk,
          }
        : null,
    [spot, talk, isPortalOpen],
  );

  return { doofusRickNpc, portal, portalCutscene: phase };
}
