import { isPlayerRestrained } from "@/gameRules/battle/playerStates";
import type { GameControlLayer } from "@/utils/types/player/controls";

/**
 * Camada de input de movimento (teclado e toque). Fica fora do hook porque é
 * uma construção pura a partir dos refs; a ordem dos `useEffect` no hook não
 * muda. O comportamento de repeat e do dash é idêntico ao original.
 */

type Ref<T> = { current: T };
type MoveRef = Ref<() => void>;

export type MovementControlDeps = {
  isLockedRef: Ref<boolean>;
  isBattleRef: Ref<boolean>;
  playerRef: Ref<Player>;
  isUpHeldRef: Ref<boolean>;
  isDownHeldRef: Ref<boolean>;
  isLeftHeldRef: Ref<boolean>;
  isRightHeldRef: Ref<boolean>;
  moveUpRef: MoveRef;
  moveDownRef: MoveRef;
  moveUpBattleRef: MoveRef;
  toggleCrouchRef: MoveRef;
  moveLeftRef: MoveRef;
  moveRightRef: MoveRef;
  startMoveLeftRef: MoveRef;
  stopMoveLeftRef: MoveRef;
  startMoveRightRef: MoveRef;
  stopMoveRightRef: MoveRef;
  startMoveUpExploreRef: MoveRef;
  stopMoveUpExploreRef: MoveRef;
  startMoveDownExploreRef: MoveRef;
  stopMoveDownExploreRef: MoveRef;
  startMoveLeftExploreRef: MoveRef;
  stopMoveLeftExploreRef: MoveRef;
  startMoveRightExploreRef: MoveRef;
  stopMoveRightExploreRef: MoveRef;
  /** Toque novo (não a repetição da tecla) numa direção, em batalha. */
  onBattleTap: (side: "left" | "right") => void;
  tryDashRef: Ref<
    (
      dir: "left" | "right",
      startMoveRef: MoveRef,
    ) => void
  >;
};

/** Monta a camada de controle e devolve também o cleanup dos explores. */
export function createMovementControls(deps: MovementControlDeps): {
  layer: GameControlLayer;
  cleanup: () => void;
} {
  const {
    isLockedRef,
    isBattleRef,
    playerRef,
    isUpHeldRef,
    isDownHeldRef,
    isLeftHeldRef,
    isRightHeldRef,
    moveUpRef,
    moveDownRef,
    moveUpBattleRef,
    toggleCrouchRef,
    moveLeftRef,
    moveRightRef,
    startMoveLeftRef,
    stopMoveLeftRef,
    startMoveRightRef,
    stopMoveRightRef,
    startMoveUpExploreRef,
    stopMoveUpExploreRef,
    startMoveDownExploreRef,
    stopMoveDownExploreRef,
    startMoveLeftExploreRef,
    stopMoveLeftExploreRef,
    startMoveRightExploreRef,
    stopMoveRightExploreRef,
    onBattleTap,
    tryDashRef,
  } = deps;

  const isGrabbed = () => isPlayerRestrained(playerRef.current);

  const layer: GameControlLayer = {
    onUp: () => {
      if (isLockedRef.current) return;
      if (isGrabbed()) return;
      if (isUpHeldRef.current) {
        if (isBattleRef.current) moveUpBattleRef.current();
        // Explore: não move imediatamente no repeat do keydown — o intervalo
        // (300ms) já cuida dos passos subsequentes para não andar rápido demais.
        return;
      }
      isUpHeldRef.current = true;
      if (isBattleRef.current) moveUpBattleRef.current();
      else {
        moveUpRef.current();
        startMoveUpExploreRef.current();
      }
    },
    onUpRelease: () => {
      isUpHeldRef.current = false;
      stopMoveUpExploreRef.current();
    },

    onDown: () => {
      if (isLockedRef.current) return;
      if (isGrabbed()) return;
      if (isDownHeldRef.current) {
        if (isBattleRef.current) toggleCrouchRef.current();
        // Explore: não move imediatamente no repeat do keydown.
        return;
      }
      isDownHeldRef.current = true;
      if (isBattleRef.current) toggleCrouchRef.current();
      else {
        moveDownRef.current();
        startMoveDownExploreRef.current();
      }
    },
    onDownRelease: () => {
      isDownHeldRef.current = false;
      stopMoveDownExploreRef.current();
    },

    onLeft: () => {
      if (isLockedRef.current) return;
      if (isBattleRef.current && !isLeftHeldRef.current) onBattleTap("left");
      if (isGrabbed()) {
        // Agarrado não anda, mas a repetição da tecla não vira toque novo.
        isLeftHeldRef.current = true;
        return;
      }
      if (isLeftHeldRef.current) {
        if (isBattleRef.current) startMoveLeftRef.current();
        // Explore: não move imediatamente no repeat do keydown.
        return;
      }
      isLeftHeldRef.current = true;
      if (isBattleRef.current) {
        tryDashRef.current("left", startMoveLeftRef);
      } else {
        moveLeftRef.current();
        startMoveLeftExploreRef.current();
      }
    },
    onLeftRelease: () => {
      isLeftHeldRef.current = false;
      stopMoveLeftRef.current();
      stopMoveLeftExploreRef.current();
    },

    onRight: () => {
      if (isLockedRef.current) return;
      if (isBattleRef.current && !isRightHeldRef.current) onBattleTap("right");
      if (isGrabbed()) {
        // Agarrado não anda, mas a repetição da tecla não vira toque novo.
        isRightHeldRef.current = true;
        return;
      }
      if (isRightHeldRef.current) {
        if (isBattleRef.current) startMoveRightRef.current();
        // Explore: não move imediatamente no repeat do keydown.
        return;
      }
      isRightHeldRef.current = true;
      if (isBattleRef.current) {
        tryDashRef.current("right", startMoveRightRef);
      } else {
        moveRightRef.current();
        startMoveRightExploreRef.current();
      }
    },
    onRightRelease: () => {
      isRightHeldRef.current = false;
      stopMoveRightRef.current();
      stopMoveRightExploreRef.current();
    },
  };

  const cleanup = () => {
    isUpHeldRef.current = false;
    isDownHeldRef.current = false;
    isLeftHeldRef.current = false;
    isRightHeldRef.current = false;
    stopMoveUpExploreRef.current();
    stopMoveDownExploreRef.current();
    stopMoveLeftExploreRef.current();
    stopMoveRightExploreRef.current();
  };

  return { layer, cleanup };
}
