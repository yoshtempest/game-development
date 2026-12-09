import { useCallback, useEffect, useState } from "react";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";

type Params = {
  isOpen: boolean;
  maxQty: number;
  onDrop: (qty: number) => void;
  onClose: () => void;
};

export function useDropControls({ isOpen, maxQty, onDrop, onClose }: Params) {
  const { pushControls } = useGameControls();
  const { playMove, playSelect, playClose } = useMenuSFX();

  const [qty, setQty] = useState(1);

  const qtyRef = useLatestRef(qty);
  const maxQtyRef = useLatestRef(maxQty);
  const onDropRef = useLatestRef(onDrop);
  const onCloseRef = useLatestRef(onClose);
  const playMoveRef = useLatestRef(playMove);
  const playSelectRef = useLatestRef(playSelect);
  const playCloseRef = useLatestRef(playClose);

  useEffect(() => {
    setQty(1);
  }, [isOpen]);

  const increase = useCallback(() => {
    playMoveRef.current();
    setQty((prev) => Math.min(prev + 1, maxQtyRef.current));
  }, [maxQtyRef, playMoveRef]);

  const decrease = useCallback(() => {
    playMoveRef.current();
    setQty((prev) => Math.max(prev - 1, 1));
  }, [playMoveRef]);

  const confirmDrop = useCallback(() => {
    playSelectRef.current();
    onDropRef.current(qtyRef.current);
  }, [onDropRef, playSelectRef, qtyRef]);

  const cancel = useCallback(() => {
    playCloseRef.current();
    onCloseRef.current();
  }, [onCloseRef, playCloseRef]);

  useEffect(() => {
    if (!isOpen) return;

    const controls = {
      onUp: () => {
        increase();
        return true;
      },

      onDown: () => {
        decrease();
        return true;
      },

      onConfirm: () => {
        confirmDrop();
        return true;
      },

      onCancel: () => {
        cancel();
        return true;
      },

      blockGlobalOpen: true,
    };

    const remove = pushControls(controls);
    return remove;
  }, [
    isOpen,
    pushControls,
    increase,
    decrease,
    confirmDrop,
    cancel,
  ]);

  return { qty, setQty, increase, decrease, confirmDrop, cancel };
}
