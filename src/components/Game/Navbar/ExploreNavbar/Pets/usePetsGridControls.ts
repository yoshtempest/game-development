import { useEffect } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import type { GameControlLayer } from "@/utils/types/player/controls";

type Deps = {
  selectedIndexRef: React.RefObject<number>;
  playMoveRef: React.RefObject<() => void>;
  playCloseRef: React.RefObject<() => void>;
  playSelectRef: React.RefObject<() => void>;
  pushControlsRef: React.RefObject<(controls: GameControlLayer) => () => void>;
  setOpenPet: React.Dispatch<React.SetStateAction<number | null>>;
};

type Params = {
  openPet: number | null;
  pets: ReturnType<typeof useLatestRef<unknown[]>>;
  selectedIndexRef: React.RefObject<number>;
  setOpenPet: React.Dispatch<React.SetStateAction<number | null>>;
  setSelectedIndex: React.Dispatch<React.SetStateAction<number>>;
  playMove: () => void;
  playClose: () => void;
  playSelect: () => void;
  pushControls: (controls: GameControlLayer) => () => void;
  petsRef: React.RefObject<ReturnType<typeof getPetsPlaceholder>>;
};
