import { useCallback } from "react";

import type { useBattleMovement } from "@/hooks/battle/player/useMovement";
import type { usePlayerMovement } from "@/hooks/player/usePlayerMovement";

type MovementRef = { current: ReturnType<typeof usePlayerMovement> };
type BattleRef = { current: ReturnType<typeof useBattleMovement> };

/**
 * Envolve a API re-criada a cada render de movimento/batalha em callbacks
 * estáveis. Os refs apontam sempre para a versão mais recente, então os
 * consumidores do contexto não re-renderizam quando o player muda.
 */
export function usePlayerMovementActions(
  movementRef: MovementRef,
  battleRef: BattleRef,
) {
  const moveUp = useCallback(() => movementRef.current.moveUp(), [movementRef]);
  const moveDown = useCallback(
    () => movementRef.current.moveDown(),
    [movementRef],
  );
  const moveLeft = useCallback(
    () => movementRef.current.moveLeft(),
    [movementRef],
  );
  const moveRight = useCallback(
    () => movementRef.current.moveRight(),
    [movementRef],
  );
  const face = useCallback(
    (direction: Direction) => movementRef.current.face(direction),
    [movementRef],
  );
  const startMoveUpExplore = useCallback(
    () => movementRef.current.startMoveUpExplore(),
    [movementRef],
  );
  const stopMoveUpExplore = useCallback(
    () => movementRef.current.stopMoveUpExplore(),
    [movementRef],
  );
  const startMoveDownExplore = useCallback(
    () => movementRef.current.startMoveDownExplore(),
    [movementRef],
  );
  const stopMoveDownExplore = useCallback(
    () => movementRef.current.stopMoveDownExplore(),
    [movementRef],
  );
  const startMoveLeftExplore = useCallback(
    () => movementRef.current.startMoveLeftExplore(),
    [movementRef],
  );
  const stopMoveLeftExplore = useCallback(
    () => movementRef.current.stopMoveLeftExplore(),
    [movementRef],
  );
  const startMoveRightExplore = useCallback(
    () => movementRef.current.startMoveRightExplore(),
    [movementRef],
  );
  const stopMoveRightExplore = useCallback(
    () => movementRef.current.stopMoveRightExplore(),
    [movementRef],
  );
  const clearAllIntervals = useCallback(
    () => movementRef.current.clearAllIntervals(),
    [movementRef],
  );

  const moveUpBattle = useCallback(
    () => battleRef.current.moveUpBattle(),
    [battleRef],
  );
  const startMoveLeft = useCallback(
    () => battleRef.current.startMoveLeft(),
    [battleRef],
  );
  const stopMoveLeft = useCallback(
    () => battleRef.current.stopMoveLeft(),
    [battleRef],
  );
  const startMoveRight = useCallback(
    () => battleRef.current.startMoveRight(),
    [battleRef],
  );
  const stopMoveRight = useCallback(
    () => battleRef.current.stopMoveRight(),
    [battleRef],
  );
  const blockStart = useCallback(
    () => battleRef.current.blockStart(),
    [battleRef],
  );
  const blockEnd = useCallback(() => battleRef.current.blockEnd(), [battleRef]);
  const toggleCrouch = useCallback(
    () => battleRef.current.toggleCrouch(),
    [battleRef],
  );
  const attack = useCallback(
    (isLateCounter?: boolean) => battleRef.current.attack(isLateCounter),
    [battleRef],
  );
  const startAbility = useCallback(
    () => battleRef.current.startAbility(),
    [battleRef],
  );
  const dash = useCallback(
    (direction: "left" | "right") => battleRef.current.dash(direction),
    [battleRef],
  );
  const setPlayerState = useCallback(
    (state: PlayerState) => battleRef.current.setPlayerState(state),
    [battleRef],
  );

  return {
    moveUp,
    moveDown,
    moveLeft,
    moveRight,
    face,
    startMoveUpExplore,
    stopMoveUpExplore,
    startMoveDownExplore,
    stopMoveDownExplore,
    startMoveLeftExplore,
    stopMoveLeftExplore,
    startMoveRightExplore,
    stopMoveRightExplore,
    clearAllIntervals,
    moveUpBattle,
    startMoveLeft,
    stopMoveLeft,
    startMoveRight,
    stopMoveRight,
    blockStart,
    blockEnd,
    toggleCrouch,
    attack,
    startAbility,
    dash,
    setPlayerState,
  };
}
