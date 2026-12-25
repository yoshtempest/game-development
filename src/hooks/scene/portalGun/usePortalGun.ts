import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router";

import { useGameControls } from "@/contexts/GameControlsContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useToast } from "@/contexts/ToastContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { useLatestRef } from "@/hooks/useLatestRef";
import { canMoveTo } from "@/gameRules/movement/collision";
import { canStepTo } from "@/gameRules/movement/levels";
import { ITEMS } from "@/data/items";
import { getTileInFront } from "@/utils/getTileInFront";
import { portalGunStore, setPortalGunAiming } from "@/utils/portalGun";
import type { PortalCutscenePhase } from "@/utils/types/scene/portalCutscene";

/** Mesma duração da animação `enterPortal` da camada do jogador. */
const PORTAL_ENTER_MS = 600;

type OpenPortal = { x: number; y: number; route: string };

/**
 * Portal Gun em qualquer cena: escolhido o destino, o portal abre no tile à
 * frente do jogador e espera ele andar até lá. Usar de novo troca o portal.
 */
export function usePortalGun(scene: SceneConfig | undefined) {
  const { pathname } = useLocation();
  const { player } = usePlayer();
  const { pushControls } = useGameControls();
  const { playSound } = useSoundEffects();
  const { showToast } = useToast();
  const { navigateWithFade } = useTransitionCtx();
  const isAiming = portalGunStore.useValue();
  const [portal, setPortal] = useState<OpenPortal | null>(null);

  const close = useCallback(() => setPortalGunAiming(false), []);

  const sceneRef = useLatestRef(scene);
  const playerRef = useLatestRef(player);
  const navigateRef = useLatestRef(navigateWithFade);
  const playSoundRef = useLatestRef(playSound);

  const openPortal = useCallback(
    (route: string) => {
      setPortalGunAiming(false);
      const current = sceneRef.current;
      if (!current) return;
      const { map, heightMap, npcs = [], tiles = [] } = current;
      const { x, y } = getTileInFront(playerRef.current, map);
      const isTaken =
        tiles.some((tile) => tile.x === x && tile.y === y) ||
        npcs.some(
          (npc) => Math.round(npc.gridX) === x && Math.round(npc.gridY) === y,
        );
      if (
        isTaken ||
        !canMoveTo(map, x, y) ||
        !canStepTo(playerRef.current.height, heightMap, x, y)
      ) {
        showToast({
          icon: ITEMS.portalGun.image,
          text: "Não cabe um portal aí. Vire para um lado livre.",
        });
        return;
      }
      playSoundRef.current("openPortal");
      setPortal({ x, y, route });
    },
    [sceneRef, playerRef, playSoundRef, showToast],
  );

  const isEntering =
    portal !== null && player.gridX === portal.x && player.gridY === portal.y;
  const route = portal?.route;

  useEffect(() => {
    if (!isEntering || !route) return;
    const id = setTimeout(
      () => navigateRef.current(route, { state: { from: pathname } }),
      PORTAL_ENTER_MS,
    );
    return () => clearTimeout(id);
  }, [isEntering, route, pathname, navigateRef]);

  // Dentro do portal ninguém anda: um passo a mais cancelaria a viagem.
  useEffect(() => {
    if (!isEntering) return;
    return pushControls({
      onUp: () => true,
      onDown: () => true,
      onLeft: () => true,
      onRight: () => true,
      onConfirm: () => true,
      onCancel: () => true,
      blockGlobalOpen: true,
    });
  }, [isEntering, player.direction, pushControls]);

  // Sair da cena com a lista aberta não pode reabri-la na próxima.
  useEffect(() => close, [close]);

  const phase: PortalCutscenePhase | undefined = isEntering
    ? "entering"
    : undefined;
  return { isAiming, portal, phase, openPortal, close };
}
