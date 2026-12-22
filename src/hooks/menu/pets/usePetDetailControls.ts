import { useEffect, type RefObject } from "react";

import { PET_STAR_MAX } from "@/data/characters/pets/petProgress";
import type { GameControlLayer } from "@/utils/types/player/controls";

type Params = {
  pushControlsRef: RefObject<
    (controls: GameControlLayer) => () => void
  >;
  playMoveRef: RefObject<() => void>;
  setSelectedStar: (updater: (prev: number) => number) => void;
  fusingRef: RefObject<{ stars: number } | null>;
  executeFuseRef: RefObject<() => void>;
  equippedInfoRef: RefObject<{ id: string } | null | undefined>;
  entryRef: RefObject<{ id: string }>;
  unequipPetRef: RefObject<() => void>;
  equipPetRef: RefObject<() => void>;
  cancelRef: RefObject<() => boolean>;
};

/** Bindings de teclado/touch do detalhe do pet; o topo da pilha captura. */
export function usePetDetailControls({
  pushControlsRef,
  playMoveRef,
  setSelectedStar,
  fusingRef,
  executeFuseRef,
  equippedInfoRef,
  entryRef,
  unequipPetRef,
  equipPetRef,
  cancelRef,
}: Params): void {
  useEffect(() => {
    const remove = pushControlsRef.current({
      onUp: () => {
        playMoveRef.current();
        setSelectedStar(
          (prev) => ((prev - 2 + PET_STAR_MAX) % PET_STAR_MAX) + 1,
        );
        return true;
      },
      onDown: () => {
        playMoveRef.current();
        setSelectedStar((prev) => (prev % PET_STAR_MAX) + 1);
        return true;
      },
      onLeft: () => {
        playMoveRef.current();
        setSelectedStar(
          (prev) => ((prev - 2 + PET_STAR_MAX) % PET_STAR_MAX) + 1,
        );
        return true;
      },
      onRight: () => {
        playMoveRef.current();
        setSelectedStar((prev) => (prev % PET_STAR_MAX) + 1);
        return true;
      },
      onConfirm: () => {
        if (fusingRef.current) {
          executeFuseRef.current();
          return true;
        }
        if (equippedInfoRef.current?.id === entryRef.current.id) {
          unequipPetRef.current();
        } else {
          equipPetRef.current();
        }
        return true;
      },
      onCancel: cancelRef.current,
      blockGlobalOpen: true,
    });
    return remove;
  }, [
    pushControlsRef,
    playMoveRef,
    setSelectedStar,
    fusingRef,
    executeFuseRef,
    equippedInfoRef,
    entryRef,
    unequipPetRef,
    equipPetRef,
    cancelRef,
  ]);
}
