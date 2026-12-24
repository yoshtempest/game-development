import { useCallback, useEffect, useState } from "react";

import { useGameControls } from "@/contexts/GameControlsContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";

import { useLatestRef } from "@/hooks/useLatestRef";

import { EXPLORE_MOVE_INTERVAL } from "@/gameRules/movement/explore";
import { getTileHeight } from "@/gameRules/movement/levels";
import {
  planPortalEntry,
  type PortalEntryPlan,
} from "@/gameRules/movement/portalEntry";
import type { PortalCutscenePhase } from "@/utils/types/scene/portalCutscene";

/** O portal termina de abrir antes de o jogador dar o primeiro passo. */
const PORTAL_OPEN_MS = 900;
/** Mesma duração da animação `enterPortal` da camada do jogador. */
const PORTAL_ENTER_MS = 600;

type Params = {
  scene: SceneConfig | undefined;
  /** Chamado com o jogador já dentro do portal. */
  onEntered: () => void;
};

/**
 * Cutscene do portal: abre ao lado de quem invoca, o jogador anda sozinho até
 * ele e some lá dentro. O controle fica travado do começo até a troca de rota.
 */
export function usePortalEntry({ scene, onEntered }: Params) {
  const { player, setPlayer } = usePlayer();
  const { pushControls } = useGameControls();
  const { playSound } = useSoundEffects();

  const [plan, setPlan] = useState<PortalEntryPlan | null>(null);
  const [isEntering, setIsEntering] = useState(false);

  const playerRef = useLatestRef(player);
  const sceneRef = useLatestRef(scene);
  const playSoundRef = useLatestRef(playSound);
  const onEnteredRef = useLatestRef(onEntered);

  const openPortal = useCallback(
    (caster: { x: number; y: number }) => {
      const current = sceneRef.current;
      const { gridX, gridY } = playerRef.current;
      const next = current
        ? planPortalEntry({
            map: current.map,
            heightMap: current.heightMap,
            caster,
            player: { x: gridX, y: gridY },
            blocked: [
              ...(current.tiles ?? []),
              ...(current.npcs ?? []).map((npc) => ({
                x: Math.round(npc.gridX),
                y: Math.round(npc.gridY),
              })),
            ],
          })
        : null;

      playSoundRef.current("openPortal");
      // Sem lugar para o portal, a viagem acontece mesmo assim.
      if (!next) {
        onEnteredRef.current();
        return;
      }
      setPlan(next);
    },
    [sceneRef, playerRef, playSoundRef, onEnteredRef],
  );

  useEffect(() => {
    if (!plan) return;

    const heightMap = sceneRef.current?.heightMap;
    const timers = plan.path.map(({ x, y, direction }, index) =>
      setTimeout(
        () =>
          setPlayer((prev) => ({
            ...prev,
            gridX: x,
            gridY: y,
            height: getTileHeight(heightMap, x, y),
            direction,
            moving: true,
            emote: undefined,
          })),
        PORTAL_OPEN_MS + index * EXPLORE_MOVE_INTERVAL,
      ),
    );
    const arrivedMs =
      PORTAL_OPEN_MS + plan.path.length * EXPLORE_MOVE_INTERVAL;
    timers.push(
      setTimeout(() => setIsEntering(true), arrivedMs),
      setTimeout(() => onEnteredRef.current(), arrivedMs + PORTAL_ENTER_MS),
    );
    return () => timers.forEach(clearTimeout);
  }, [plan, sceneRef, setPlayer, onEnteredRef]);

  // A cena reempilha os controles dela a cada passo; a trava acompanha a
  // posição para continuar no topo da pilha.
  useEffect(() => {
    if (!plan) return;
    return pushControls({
      onUp: () => true,
      onDown: () => true,
      onLeft: () => true,
      onRight: () => true,
      onConfirm: () => true,
      onCancel: () => true,
      blockGlobalOpen: true,
    });
  }, [plan, player.gridX, player.gridY, player.direction, pushControls]);

  const phase: PortalCutscenePhase | undefined = !plan
    ? undefined
    : isEntering
      ? "entering"
      : "opening";

  return { portal: plan?.portal ?? null, phase, openPortal };
}
