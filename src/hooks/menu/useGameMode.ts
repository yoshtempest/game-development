import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useGameControls } from "@/contexts/GameControlsContext";
import { circularNext, circularPrev } from "@/gameRules/menu/navigation";
import { getSelected } from "@/gameRules/menu/selection";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";

const GAME_MODE_OPTIONS = [
  { label: "História", route: "/home" },
  { label: "PVP Online", route: "/matchmaking" },
  { label: "História Online", route: "/story/online" }, // opcional
];

export function useGameModeMenu() {
  const navigate = useNavigate();
  const { pushControls } = useGameControls();
  const { playMove, playSelect } = useMenuSFX();

  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectedIndexRef = useRef(selectedIndex);

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  const playMoveRef = useLatestRef(playMove);
  const playSelectRef = useLatestRef(playSelect);
  const pushControlsRef = useLatestRef(pushControls);
  const navigateRef = useLatestRef(navigate);

  /** Abre o modo de jogo do índice recebido. Teclado e clique compartilham. */
  const openIndex = (index: number) => {
    playSelectRef.current();
    const selected = getSelected(GAME_MODE_OPTIONS, index);
    void navigateRef.current(selected.route);
  };
  const openIndexRef = useLatestRef(openIndex);

  /** Clique/toque num modo: seleciona e navega no mesmo frame. */
  const activateIndex = (index: number) => {
    setSelectedIndex(index);
    openIndexRef.current(index);
  };

  useEffect(() => {
    const controls = {
      onUp: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          circularPrev(prev, GAME_MODE_OPTIONS.length),
        );
      },

      onDown: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          circularNext(prev, GAME_MODE_OPTIONS.length),
        );
      },

      onConfirm: () => {
        openIndexRef.current(selectedIndexRef.current);
        return true;
      },

      // ❌ não tem cancel aqui (menu inicial)
      onCancel: () => {},

      blockGlobalOpen: true,
    };

    const remove = pushControlsRef.current(controls);
    return () => remove();
  }, [playMoveRef, playSelectRef, pushControlsRef, openIndexRef]);

  return {
    selectedIndex,
    options: GAME_MODE_OPTIONS,
    activateIndex,
  };
}
