import type { RefObject } from "react";

import { gridMove } from "@/gameRules/menu/navigation";
import type { GameControlLayer } from "@/utils/types/player/controls";

type Params = {
  colsRef: RefObject<number>;
  sizeRef: RefObject<number>;
  selectedIndexRef: RefObject<number>;
  playMoveRef: RefObject<() => void>;
  playCloseRef: RefObject<() => void>;
  setSelectedIndex: (updater: (prev: number) => number) => void;
  pickAt: (index: number) => void;
  close: () => void;
};

/** Camada de controles do container (grade + confirmar/cancelar). */
export function buildContainerControls({
  colsRef,
  sizeRef,
  selectedIndexRef,
  playMoveRef,
  playCloseRef,
  setSelectedIndex,
  pickAt,
  close,
}: Params): GameControlLayer {
  const move = (direction: "up" | "down" | "left" | "right") => () => {
    playMoveRef.current();
    setSelectedIndex((prev) =>
      gridMove(prev, colsRef.current, direction, sizeRef.current),
    );
    return true;
  };

  return {
    onUp: move("up"),
    onDown: move("down"),
    onLeft: move("left"),
    onRight: move("right"),

    onConfirm: () => {
      pickAt(selectedIndexRef.current);
      return true;
    },

    onCancel: () => {
      playCloseRef.current();
      close();
      return true;
    },

    blockGlobalOpen: true,
  };
}
