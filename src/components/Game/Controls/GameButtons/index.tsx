import { useState, useCallback, useEffect, useRef } from "react";

import type { UIButtonType } from "@/data/uiButtonKeys";
import { useKeyHints } from "@/utils/keyBindings";
import { UI_BUTTON_COOLDOWNS, UI_BUTTON_KEYS } from "@/data/uiButtonKeys";
import styles from "./styles.module.css";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { useBattleNavbar } from "@/contexts/Battle/BattleNavbarContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCombatTutorial } from "@/contexts/Battle/CombatTutorialContext";
import { useTouchControlsLayout } from "@/contexts/TouchControlsLayoutContext";
import { useDraggableControl } from "@/components/Game/Controls/useDraggableControl";

/** Toque curto de vibração ao apertar B/L: o dedo cobre o botão. */
const TOUCH_FEEDBACK_MS = 10;

function useUiButtonCooldowns() {
  const [cooldowns, setCooldowns] = useState<Record<UIButtonType, boolean>>({
    confirm: false,
    cancel: false,
    open: false,
  });
  const timersRef = useRef<
    Partial<Record<UIButtonType, ReturnType<typeof setTimeout>>>
  >({});

  const trigger = useCallback((id: UIButtonType) => {
    setCooldowns((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
    if (timersRef.current[id]) clearTimeout(timersRef.current[id]);
    timersRef.current[id] = setTimeout(() => {
      setCooldowns((prev) => ({ ...prev, [id]: false }));
      timersRef.current[id] = undefined;
    }, UI_BUTTON_COOLDOWNS[id]);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach((timer) => {
        if (timer) clearTimeout(timer);
      });
    };
  }, []);

  return { cooldowns, trigger };
}

export function GameButtons() {
  const { activeControls, closeAllMenus } = useGameControls();
  const { highlightedControl } = useCombatTutorial();
  const { openNavbar } = useNavbar();
  const { isBattleNavOpen, toggleBattleNavbar } = useBattleNavbar();
  const { player } = usePlayer();
  const { cooldowns, trigger } = useUiButtonCooldowns();
  const { layout, isEditing, setControlPosition } = useTouchControlsLayout();
  const onMove = useCallback(
    (pos: { x: number; y: number }) => setControlPosition("actions", pos),
    [setControlPosition],
  );
  const { loose } = useKeyHints();
  const drag = useDraggableControl({ enabled: isEditing, onMove });

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const binding = UI_BUTTON_KEYS.find((b) => b.key === e.key);
      if (!binding) return;
      if (binding.preventDefault) e.preventDefault();
      trigger(binding.id);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [trigger]);

  function handleOpen() {
    if (activeControls?.onOpen) {
      activeControls.onOpen();
      return;
    }

    // Em batalha (ou com a BattleNavbar aberta) o open alterna a
    // BattleNavbar: o special saiu de g/Tab e virou botão de habilidade.
    if (player.mode === "battle" || isBattleNavOpen) {
      toggleBattleNavbar();
      return;
    }

    if (activeControls?.blockGlobalOpen && player.mode === "explore") {
      closeAllMenus();
      return;
    }

    if (!activeControls?.blockGlobalOpen && player.mode === "explore") {
      openNavbar();
    }
  }

  function handleConfirmDown() {
    navigator.vibrate?.(TOUCH_FEEDBACK_MS);
    activeControls?.onConfirm?.();
    trigger("confirm");
  }

  function handleConfirmUp() {
    activeControls?.onConfirmRelease?.();
  }

  function handleCancelDown() {
    navigator.vibrate?.(TOUCH_FEEDBACK_MS);
    activeControls?.onCancel?.();
    trigger("cancel");
  }

  function handleCancelUp() {
    activeControls?.onCancelRelease?.();
  }

  return (
    <div
      className={`${styles.actionsSlot} ${isEditing ? styles.editing : ""}`}
      style={{ left: `${layout.actions.x}%`, top: `${layout.actions.y}%` }}
      onPointerDown={drag.onPointerDown}
      onPointerMove={drag.onPointerMove}
      onPointerUp={drag.onPointerUp}
      onPointerCancel={drag.onPointerCancel}
    >
      {isEditing && <div className={styles.editBadge}>Mover</div>}
      <div className={`${styles.gameButtons} ${isEditing ? styles.editBlocker : ""}`}>
        <div className={styles.row}>
          <button
            className={`${styles.open} ${cooldowns.open ? styles.cooldown : ""}`}
            onPointerDown={handleOpen}
          />
        </div>
        <div className={styles.row}>
          <button
            className={`${styles.button} ${cooldowns.cancel ? styles.cooldown : ""}`}
            style={
              highlightedControl === "cancel"
                ? { border: "3px solid white" }
                : undefined
            }
            onPointerDown={handleCancelDown}
            onPointerUp={handleCancelUp}
            onPointerLeave={handleCancelUp}
          >
            {loose("B")}
          </button>

          <button
            className={`${styles.button} ${cooldowns.confirm ? styles.cooldown : ""}`}
            style={
              highlightedControl === "confirm"
                ? { border: "3px solid white" }
                : undefined
            }
            onPointerDown={handleConfirmDown}
            onPointerUp={handleConfirmUp}
            onPointerLeave={handleConfirmUp}
          >
            {loose("L")}
          </button>
        </div>
      </div>
    </div>
  );
}
