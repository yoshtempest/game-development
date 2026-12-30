import { useEffect, useRef, useState } from "react";
import { useGameControls } from "@/contexts/GameControlsContext";
import { usePlayerActions } from "@/contexts/PlayerContext";
import { useFlags } from "@/contexts/FlagContext";
import { circularNext, circularPrev } from "@/gameRules/menu/navigation";
import { getSelected } from "@/gameRules/menu/selection";
import { soundEffectPath } from "@/utils/paths";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";

const CLASSES: PlayerClass[] = ["fracote", "idiota", "amostradinho"];

export function useClassSelection(isActive: boolean, onConfirm?: () => void) {
  const { pushControls } = useGameControls();
  const { chooseClass } = usePlayerActions();
  const { setFlag } = useFlags();
  const { playMove, playSelect } = useMenuSFX();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedIndexRef = useRef(selectedIndex);

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  const playMoveRef = useLatestRef(playMove);
  const playSelectRef = useLatestRef(playSelect);
  const pushControlsRef = useLatestRef(pushControls);
  const chooseClassRef = useLatestRef(chooseClass);
  const setFlagRef = useLatestRef(setFlag);
  const onConfirmRef = useLatestRef(onConfirm);

  /** Confirma a classe do índice recebido (teclado e clique compartilham). */
  const confirmAt = (index: number) => {
    playSelectRef.current();
    const selected = getSelected(CLASSES, index);
    if (selected === "amostradinho") {
      const audio = new Audio(
        soundEffectPath("dialogue/ifClassIsAmostradinho.mp3"),
      );
      audio.play().catch(() => {});
    }
    chooseClassRef.current(selected);
    setFlagRef.current("chose_class");
    onConfirmRef.current?.();
  };
  const confirmAtRef = useLatestRef(confirmAt);

  /** Clique/toque numa classe: seleciona e confirma no mesmo frame. */
  const activateIndex = (index: number) => {
    setSelectedIndex(index);
    confirmAtRef.current(index);
  };

  useEffect(() => {
    if (!isActive) return;

    const controls = {
      onRight: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => circularNext(prev, CLASSES.length));
      },

      onLeft: () => {
        playMoveRef.current();
        setSelectedIndex((prev) => circularPrev(prev, CLASSES.length));
      },

      onConfirm: () => {
        confirmAtRef.current(selectedIndexRef.current);
        return true;
      },

      blockGlobalOpen: true,
    };

    const remove = pushControlsRef.current(controls);
    return () => remove();
  }, [
    isActive,
    confirmAtRef,
    playMoveRef,
    pushControlsRef,
  ]);

  return {
    classes: CLASSES,
    selectedIndex,
    activateIndex,
  };
}
