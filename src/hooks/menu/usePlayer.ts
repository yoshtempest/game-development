import { useEffect, useRef, useState } from "react";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { CHARACTERS, DEFAULT_CHARACTER } from "@/data/characters/list";

const SCROLL_AMOUNT = 60;
const TOTAL_ITEMS = CHARACTERS.length + 1; // Resumo + 12 characters

export function usePlayerMenu(
  isOpen: boolean,
  scrollRef?: React.RefObject<HTMLDivElement | null>,
  claimRewardRef?: React.RefObject<(index: number) => boolean>,
  rewardsCountRef?: React.RefObject<number>,
) {
  const { pushControls } = useGameControls();
  const { playMove, playSelect } = useMenuSFX();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedIndexRef = useRef(selectedIndex);

  const [subView, setSubView] = useState<"main" | "rewards">("main");
  const [selectedRewardIndex, setSelectedRewardIndex] = useState(0);
  const selectedRewardIndexRef = useRef(selectedRewardIndex);

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    selectedRewardIndexRef.current = selectedRewardIndex;
  }, [selectedRewardIndex]);

  const playMoveRef = useLatestRef(playMove);
  const playSelectRef = useLatestRef(playSelect);
  const pushControlsRef = useLatestRef(pushControls);

  /** Clique/toque num personagem (0 = resumo): seleciona direto. */
  const selectIndex = (index: number) => {
    playMoveRef.current();
    setSelectedIndex(index);
  };

  /** Clique/toque em "Recompensas": abre a subtela. */
  const openRewards = () => {
    playSelectRef.current();
    setSelectedRewardIndex(0);
    setSubView("rewards");
  };

  const doScroll = useRef((dy: number) => {
    scrollRef?.current?.scrollBy({ top: dy, behavior: "smooth" });
  });

  useEffect(() => {
    if (!isOpen) return;

    if (subView === "rewards") {
      const controls = {
        onUp: () => {
          playMoveRef.current();
          const count = rewardsCountRef?.current ?? 0;
          if (count <= 0) return true;
          setSelectedRewardIndex((prev) => (prev > 0 ? prev - 1 : count - 1));
          return true;
        },

        onDown: () => {
          playMoveRef.current();
          const count = rewardsCountRef?.current ?? 0;
          if (count <= 0) return true;
          setSelectedRewardIndex((prev) => (prev < count - 1 ? prev + 1 : 0));
          return true;
        },

        onConfirm: () => {
          const claimed = claimRewardRef?.current(
            selectedRewardIndexRef.current,
          );
          if (claimed) playSelectRef.current();
          return true;
        },

        onCancel: () => {
          playSelectRef.current();
          setSubView("main");
          return true;
        },

        blockGlobalOpen: true,
      };

      const remove = pushControlsRef.current(controls);
      return () => remove();
    }

    const controls = {
      onUp: () => {
        doScroll.current(-SCROLL_AMOUNT);
        return true;
      },

      onDown: () => {
        doScroll.current(SCROLL_AMOUNT);
        return true;
      },

      onLeft: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : TOTAL_ITEMS - 1));
        return true;
      },

      onRight: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => (prev < TOTAL_ITEMS - 1 ? prev + 1 : 0));
        return true;
      },

      onConfirm: () => {
        playSelectRef.current();
        setSelectedRewardIndex(0);
        setSubView("rewards");
        return true;
      },

      blockGlobalOpen: true,
    };

    const remove = pushControlsRef.current(controls);
    return () => remove();
  }, [
    isOpen,
    subView,
    claimRewardRef,
    rewardsCountRef,
    playMoveRef,
    playSelectRef,
    pushControlsRef,
  ]);

  const isSummaryView = selectedIndex === 0;

  return {
    selectedIndex,
    isSummaryView,
    selectedChar: isSummaryView
      ? DEFAULT_CHARACTER
      : (CHARACTERS[selectedIndex - 1] ?? DEFAULT_CHARACTER),
    charIds: CHARACTERS,
    subView,
    setSubView,
    selectedRewardIndex,
    setSelectedRewardIndex,
    selectIndex,
    openRewards,
  };
}
