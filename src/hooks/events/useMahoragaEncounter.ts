import { useEffect, useRef } from "react";

import { usePlayer } from "@/contexts/PlayerContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";
import { useMahoragaEvent } from "@/hooks/events/useMahoragaEvent";
import { useLatestRef } from "@/hooks/useLatestRef";

/**
 * Nível do Mahoraga no encontro. Decisão para revisar: fixo (e não sorteado
 * por faixa como os encontros aleatórios) porque é boss de evento.
 */
export const MAHORAGA_NPC_LEVEL = 30;

export const MAHORAGA_BATTLE_ROUTE = "/battle/mahoraga";

/**
 * Encontro forçado com o Mahoraga: enquanto o evento estiver `active`, o
 * próximo passo do jogador no local leva à batalha (issue #444). Quem chama é
 * só Shibuya.
 */
export function useMahoragaEncounter() {
  const { player } = usePlayer();
  const { navigateWithFade } = useTransitionCtx();
  const { status, markFought } = useMahoragaEvent();

  const playerRef = useLatestRef(player);
  const statusRef = useLatestRef(status);
  const markFoughtRef = useLatestRef(markFought);
  const navigateRef = useLatestRef(navigateWithFade);
  const lastPositionRef = useRef({ x: player.gridX, y: player.gridY });

  useEffect(() => {
    const current = playerRef.current;
    const moved =
      current.gridX !== lastPositionRef.current.x ||
      current.gridY !== lastPositionRef.current.y;
    lastPositionRef.current = { x: current.gridX, y: current.gridY };
    if (!moved) return;
    if (current.mode !== "explore" || statusRef.current !== "active") return;

    markFoughtRef.current();
    void navigateRef.current(MAHORAGA_BATTLE_ROUTE, {
      state: { npcLevel: MAHORAGA_NPC_LEVEL },
    });
  }, [
    player.gridX,
    player.gridY,
    playerRef,
    statusRef,
    markFoughtRef,
    navigateRef,
  ]);
}
