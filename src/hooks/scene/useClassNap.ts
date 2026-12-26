import { useCallback, useEffect, useState } from "react";

import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";

import { useGameControlsLayer } from "@/hooks/game/useGameControlsLayer";
import { useLatestRef } from "@/hooks/useLatestRef";

import { NAP_DARK_MS, NAP_MS } from "@/data/scene/nap";

type Tile = { x: number; y: number };

const BLOCKED = {
  onUp: () => true,
  onDown: () => true,
  onLeft: () => true,
  onRight: () => true,
  onConfirm: () => true,
  onCancel: () => true,
  blockGlobalOpen: true,
};

/**
 * Cochilo na cadeira (issue #417): senta, a tela escurece, a barra de sono
 * enche no escuro e o personagem levanta onde estava.
 */
export function useClassNap(onWake: () => void) {
  const { player, setPosition, setEmote } = usePlayer();
  const { resetSleep } = useCharacterProgress();
  const [chair, setChair] = useState<Tile | null>(null);
  const [origin, setOrigin] = useState<ExplorePosition | null>(null);

  const playerRef = useLatestRef(player);
  const actionsRef = useLatestRef({ setPosition, setEmote, resetSleep, onWake });

  const sit = useCallback(
    (tile: Tile) => {
      const { gridX, gridY, direction } = playerRef.current;
      setOrigin({ x: gridX, y: gridY, direction });
      setChair(tile);
      actionsRef.current.setPosition(tile.x, tile.y, "down");
      actionsRef.current.setEmote("sitting");
    },
    [playerRef, actionsRef],
  );

  useEffect(() => {
    if (!chair || !origin) return;
    const dark = setTimeout(
      () => actionsRef.current.resetSleep(playerRef.current.character),
      NAP_DARK_MS,
    );
    const wake = setTimeout(() => {
      const actions = actionsRef.current;
      actions.setEmote(null);
      actions.setPosition(origin.x, origin.y, origin.direction);
      setChair(null);
      actions.onWake();
    }, NAP_MS);
    return () => {
      clearTimeout(dark);
      clearTimeout(wake);
    };
  }, [chair, origin, actionsRef, playerRef]);

  const isNapping = chair !== null;
  useGameControlsLayer(isNapping ? BLOCKED : null, [isNapping]);

  return { isNapping, sit };
}
