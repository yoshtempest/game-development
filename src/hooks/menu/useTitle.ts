import { useCallback, useEffect, useRef, useState } from "react";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useTitles } from "@/contexts/Navbar/TitleContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { TITLE_IDS } from "@/data/titles";

export function useTitleMenu(
  isOpen: boolean,
  listRef?: React.RefObject<HTMLDivElement | null>,
) {
  const { pushControls } = useGameControls();
  const { titlesData, equipTitle } = useTitles();
  const { playMove, playSelect } = useMenuSFX();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedIndexRef = useRef(selectedIndex);

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  // scroll suave automático
  useEffect(() => {
    if (!listRef?.current) return;

    const selectedElement = listRef.current.children[
      selectedIndex
    ] as HTMLElement;
    if (!selectedElement) return;

    selectedElement.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedIndex, listRef]);

  const playMoveRef = useLatestRef(playMove);
  const playSelectRef = useLatestRef(playSelect);
  const pushControlsRef = useLatestRef(pushControls);
  const equipTitleRef = useLatestRef(equipTitle);

  /**
   * Clique/toque: seleciona o card e equipa se o título já estiver liberado.
   * O índice vem do clique, então não depende do ref de seleção.
   */
  const activateIndex = useCallback(
    (index: number) => {
      setSelectedIndex(index);
      const id = TITLE_IDS[index];
      if (!id) return;
      const prog = titlesData.progress[id];
      if (!prog || prog.level === 0) return;
      playSelectRef.current();
      equipTitleRef.current(id);
    },
    [titlesData.progress, equipTitleRef, playSelectRef],
  );

  useEffect(() => {
    if (!isOpen) return;

    const controls = {
      onUp: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 2 : TITLE_IDS.length - 2,
        );
      },
      onLeft: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          prev >= 0 ? prev - 1 : TITLE_IDS.length - 1,
        );
      },
      onRight: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          prev >= 0 ? prev + 1 : TITLE_IDS.length + 1,
        );
      },
      onDown: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          prev < TITLE_IDS.length - 2 ? prev + 2 : 0,
        );
      },

      onConfirm: () => {
        const id = TITLE_IDS[selectedIndexRef.current]!;
        const prog = titlesData.progress[id];
        if (!prog || prog.level === 0) return true;

        playSelectRef.current();
        equipTitleRef.current(id);
        return true;
      },

      blockGlobalOpen: true,
    };

    const remove = pushControlsRef.current(controls);
    return () => remove();
  }, [
    isOpen,
    titlesData.progress,
    equipTitleRef,
    playMoveRef,
    playSelectRef,
    pushControlsRef,
  ]);

  return {
    selectedIndex,
    titleIds: TITLE_IDS,
    equippedId: titlesData.equippedId,
    activateIndex,
  };
}
