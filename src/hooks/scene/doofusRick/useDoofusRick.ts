import { useCallback, useMemo, useState } from "react";
import { useLocation } from "react-router";

import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { doofusRickDialogue } from "@/data/dialogues/doofusRick";

import { PORTAL_ROOM_ROUTES } from "@/scenes/shared/routes";
import { npcPath } from "@/utils/paths";
import type { SceneNPCData } from "@/utils/types/maps/exploreScene";
import type { DialogueSystem } from "@/utils/types/sceneHooks";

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
 */
export function useDoofusRick(spots: readonly DoofusRickSpot[]) {
  const { pathname } = useLocation();
  const { playSound } = useSoundEffects();
  const { navigateWithFade } = useTransitionCtx();
  const [spot] = useState<DoofusRickSpot | null>(
    () => spots[Math.floor(Math.random() * spots.length)] ?? null,
  );

  const talk = useCallback((dialogueSystem: DialogueSystem) => {
    dialogueSystem.start(doofusRickDialogue, () => {
      playSound("openPortal");
      navigateWithFade(PORTAL_ROOM_ROUTES.ONE, { state: { from: pathname } });
    });
  }, [playSound, navigateWithFade, pathname]);

  const doofusRickNpc = useMemo<SceneNPCData | null>(
    () =>
      spot
        ? {
            id: "doofusRick",
            gridX: spot.gridX,
            gridY: spot.gridY,
            src: npcPath("/doofusRick/default.webp"),
            interaction: talk,
          }
        : null,
    [spot, talk],
  );

  return { doofusRickNpc };
}
