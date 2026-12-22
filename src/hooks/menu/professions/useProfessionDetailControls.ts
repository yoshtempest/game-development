import { useEffect, type RefObject } from "react";

import type { GameControlLayer } from "@/utils/types/player/controls";

type Params = {
  pushControlsRef: RefObject<(controls: GameControlLayer) => () => void>;
  playMoveRef: RefObject<() => void>;
  playCloseRef: RefObject<() => void>;
  craftTierRef: RefObject<(tierIndex: number) => void>;
  onCloseRef: RefObject<() => void>;
  selectedIndexRef: RefObject<number>;
  setSelectedIndex: (updater: (prev: number) => number) => void;
  tierCount: number;
};

/** Bindings de teclado/touch do detalhe de profissão (pilha de controles). */
export function useProfessionDetailControls({
  pushControlsRef,
  playMoveRef,
  playCloseRef,
  craftTierRef,
  onCloseRef,
  selectedIndexRef,
  setSelectedIndex,
  tierCount,
}: Params): void {
  useEffect(() => {
    const remove = pushControlsRef.current({
      onUp: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => (prev - 1 + tierCount) % tierCount);
        return true;
      },
      onDown: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => (prev + 1) % tierCount);
        return true;
      },
      onConfirm: () => {
        craftTierRef.current(selectedIndexRef.current);
        return true;
      },
      onCancel: () => {
        playCloseRef.current();
        onCloseRef.current();
        return true;
      },
      blockGlobalOpen: true,
    });
    return remove;
  }, [
    pushControlsRef,
    playMoveRef,
    playCloseRef,
    craftTierRef,
    onCloseRef,
    selectedIndexRef,
    setSelectedIndex,
    tierCount,
  ]);
}
