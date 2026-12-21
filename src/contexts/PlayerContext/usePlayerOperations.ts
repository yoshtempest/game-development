import { useCallback, type Dispatch, type SetStateAction } from "react";

import { CHARACTER_KEY } from "@/data/storageKeys";
import { BATTLE_DEFAULT_STATE } from "@/gameRules/battle/defaultState";
import type { BlockedTile } from "@/gameRules/movement/explore";
import { slotKey } from "@/services/save/slotManager";
import type { CollisionParams } from "@/utils/types/battle/collision";

type Params = {
  setPlayer: Dispatch<SetStateAction<Player>>;
  playerModeRef: { current: PlayerMode };
  previousModeRef: { current: PlayerMode };
  setCurrentMap: Dispatch<SetStateAction<number[][]>>;
  setCurrentHeightMap: Dispatch<SetStateAction<number[][]>>;
  setPlayerClass: Dispatch<SetStateAction<PlayerClass>>;
  battleCollisionRef: { current: CollisionParams };
  blockedTilesRef: { current: BlockedTile[] };
  toggleInventory: () => void;
  toggleNavbar: () => void;
};

/**
 * Ações de controle do player (mapa, colisão, modo, posição, personagem).
 * Todas mantêm identidade estável via `useCallback` para o contexto de ações.
 */
export function usePlayerOperations({
  setPlayer,
  playerModeRef,
  previousModeRef,
  setCurrentMap,
  setCurrentHeightMap,
  setPlayerClass,
  battleCollisionRef,
  blockedTilesRef,
  toggleInventory,
  toggleNavbar,
}: Params) {
  const setBattleCollision = useCallback(
    (params: CollisionParams) => {
      battleCollisionRef.current = params;
    },
    [battleCollisionRef],
  );

  const setBlockedTiles = useCallback(
    (tiles: BlockedTile[]) => {
      blockedTilesRef.current = tiles;
    },
    [blockedTilesRef],
  );

  const setMap = useCallback(
    (map: number[][]) => {
      setCurrentMap(map);
    },
    [setCurrentMap],
  );

  const setHeightMap = useCallback(
    (heightMap: number[][]) => {
      setCurrentHeightMap(heightMap);
    },
    [setCurrentHeightMap],
  );

  const chooseClass = useCallback(
    (cls: PlayerClass) => {
      setPlayerClass(cls);
    },
    [setPlayerClass],
  );

  const openInventory = useCallback(() => {
    if (playerModeRef.current !== "explore") return;
    toggleInventory();
  }, [playerModeRef, toggleInventory]);

  const openNavbar = useCallback(() => {
    const mode = playerModeRef.current;
    if (mode !== "explore" && mode !== "menu") return;
    toggleNavbar();
  }, [playerModeRef, toggleNavbar]);

  const setMode = useCallback(
    (mode: PlayerMode) => {
      setPlayer((p) => ({
        ...p,
        mode,
        ...(mode === "battle" && p.mode !== "battle"
          ? { ...BATTLE_DEFAULT_STATE, emote: undefined }
          : {}),
      }));
      if (mode === "menu" && playerModeRef.current !== "menu") {
        previousModeRef.current = playerModeRef.current;
      }
    },
    [playerModeRef, previousModeRef, setPlayer],
  );

  const setEmote = useCallback(
    (emote: ExploreEmote | null) => {
      setPlayer((p) =>
        p.mode === "battle" ? p : { ...p, emote: emote ?? undefined },
      );
    },
    [setPlayer],
  );

  const restoreMode = useCallback(() => {
    // Nunca derrubar o mode "battle": fechar uma navbar da exploração durante
    // o início de uma batalha não pode reverter o mode da cena de luta.
    setPlayer((p) =>
      p.mode === "battle" ? p : { ...p, mode: previousModeRef.current },
    );
  }, [previousModeRef, setPlayer]);

  const resetBattleState = useCallback(() => {
    setPlayer((p) => ({ ...p, ...BATTLE_DEFAULT_STATE }));
  }, [setPlayer]);

  const setPosition = useCallback(
    (
      x: number,
      y: number,
      direction: Player["direction"] = "down",
      height?: number,
    ) => {
      setPlayer((prev) => ({
        ...prev,
        gridX: x,
        gridY: y,
        direction,
        ...(height !== undefined ? { height } : {}),
      }));
    },
    [setPlayer],
  );

  const setCharacter = useCallback(
    (character: Player["character"]) => {
      localStorage.setItem(slotKey(CHARACTER_KEY), character);
      setPlayer((prev) => ({ ...prev, character }));
    },
    [setPlayer],
  );

  return {
    setBattleCollision,
    setBlockedTiles,
    setMap,
    setHeightMap,
    chooseClass,
    openInventory,
    openNavbar,
    setMode,
    setEmote,
    restoreMode,
    resetBattleState,
    setPosition,
    setCharacter,
  };
}
