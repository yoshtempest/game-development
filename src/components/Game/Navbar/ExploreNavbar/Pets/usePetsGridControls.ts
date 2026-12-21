import { useEffect, useRef } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import type { PetEntry } from "@/hooks/menu/pets/menu/types";
import { gridMove } from "@/gameRules/menu/navigation";
import type { GameControlLayer } from "@/utils/types/player/controls";

type Params = {
  openPet: number | null;
  pets: PetEntry[];
  selectedIndex: number;
  setSelectedIndex: React.Dispatch<React.SetStateAction<number>>;
  setOpenPet: React.Dispatch<React.SetStateAction<number | null>>;
  playMove: () => void;
  playClose: () => void;
  playSelect: () => void;
  pushControls: (controls: GameControlLayer) => () => void;
};

/** Camada de teclado/touch da grade de pets (4 colunas). */
export function usePetsGridControls({
  openPet,
  pets,
  selectedIndex,
  setSelectedIndex,
  setOpenPet,
  playMove,
  playClose,
  playSelect,
  pushControls,
}: Params): void {
  const selectedIndexRef = useRef(selectedIndex);
  const petsRef = useLatestRef(pets);
  const playMoveRef = useLatestRef(playMove);
  const playCloseRef = useLatestRef(playClose);
  const playSelectRef = useLatestRef(playSelect);
  const pushControlsRef = useLatestRef(pushControls);

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    if (openPet !== null) return;

    const remove = pushControlsRef.current({
      onUp: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          gridMove(prev, 4, "up", petsRef.current.length),
        );
        return true;
      },
      onDown: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          gridMove(prev, 4, "down", petsRef.current.length),
        );
        return true;
      },
      onLeft: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          gridMove(prev, 4, "left", petsRef.current.length),
        );
        return true;
      },
      onRight: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          gridMove(prev, 4, "right", petsRef.current.length),
        );
        return true;
      },
      onConfirm: () => {
        const entry = petsRef.current[selectedIndexRef.current];
        if (!entry) return true;
        setOpenPet(selectedIndexRef.current);
        playSelectRef.current();
        return true;
      },
      onCancel: () => {
        playCloseRef.current();
        return false;
      },
      blockGlobalOpen: true,
    });
    return remove;
  }, [
    pushControlsRef,
    playMoveRef,
    playCloseRef,
    playSelectRef,
    petsRef,
    selectedIndexRef,
    setSelectedIndex,
    setOpenPet,
    openPet,
  ]);
}
