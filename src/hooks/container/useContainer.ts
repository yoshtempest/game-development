import type { Params } from "./types";
import { useCallback, useEffect, useRef, useState } from "react";

import { useGameControls } from "@/contexts/GameControlsContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";

import type { ContainerSlots } from "@/utils/types/container";
import { buildContainerControls } from "./containerControls";
import { useContainerRespawn } from "./useContainerRespawn";

export function useContainer({
  storageKey,
  defaultSlots,
  size,
  cols = 3,
  onPickup,
  onClose,
  respawn,
}: Params) {
  const { pushControls } = useGameControls();
  const { playMove, playSelect, playClose } = useMenuSFX();

  const [slots, setSlots] = useCompressedStorage<ContainerSlots>(
    storageKey,
    defaultSlots,
  );
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const slotsRef = useLatestRef(slots);
  const selectedIndexRef = useLatestRef(selectedIndex);
  const colsRef = useLatestRef(cols);
  const sizeRef = useLatestRef(size);

  const playMoveRef = useLatestRef(playMove);
  const playSelectRef = useLatestRef(playSelect);
  const playCloseRef = useLatestRef(playClose);
  const onPickupRef = useLatestRef(onPickup);
  const onCloseRef = useLatestRef(onClose);
  const respawnRef = useLatestRef(respawn);

  // Ref para rastrear quando o item foi pego pela última vez (timestamp)
  const lastPickupTimeRef = useRef<number | null>(null);

  const open = useCallback(() => {
    setSelectedIndex(0);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    onCloseRef.current?.();
  }, [onCloseRef]);

  /**
   * Pega o item do slot do índice recebido. Teclado e clique compartilham,
   * então o clique no slot se comporta exatamente como confirmar nele.
   */
  const pickAt = useCallback(
    (index: number) => {
      setSelectedIndex(index);
      const slot = slotsRef.current[index] ?? null;
      if (!slot) return;

      const handled = onPickupRef.current?.(index, slot) ?? true;
      if (!handled) return;

      setSlots((prev) => prev.map((s, i) => (i === index ? null : s)));
      playSelectRef.current();

      // Se este é o slot de respawn, registra o tempo do pickup
      if (respawnRef.current && index === respawnRef.current.slot) {
        lastPickupTimeRef.current = Date.now();
      }
    },
    [onPickupRef, playSelectRef, respawnRef, setSlots, slotsRef],
  );

  useContainerRespawn({
    respawnRef,
    slotsRef,
    setSlots,
    lastPickupTimeRef,
  });

  useEffect(() => {
    if (!isOpen) return;

    const controls = buildContainerControls({
      colsRef,
      sizeRef,
      selectedIndexRef,
      playMoveRef,
      playCloseRef,
      setSelectedIndex,
      pickAt,
      close,
    });

    const remove = pushControls(controls);
    return remove;
  }, [
    isOpen,
    pushControls,
    close,
    setSlots,
    colsRef,
    onPickupRef,
    pickAt,
    playCloseRef,
    playMoveRef,
    playSelectRef,
    selectedIndexRef,
    sizeRef,
    slotsRef,
    respawnRef,
  ]);

  return {
    isOpen,
    open,
    close,
    slots,
    setSlots,
    selectedIndex,
    pickAt,
  };
}
