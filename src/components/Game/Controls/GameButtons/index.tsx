import { useState, useCallback, useEffect, useRef } from "react";

import { getComboAction } from "@/data/battle/comboActions";
import { useSettings } from "@/hooks/settings/useSetting";
import { resolveBattleSprite } from "@/utils/paths";
import type { UIButtonType } from "@/data/uiButtonKeys";
import { useKeyHints } from "@/utils/keyBindings";
import { UI_BUTTON_KEYS } from "@/data/uiButtonKeys";
import styles from "./styles.module.css";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { useBattleNavbar } from "@/contexts/Battle/BattleNavbarContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCombatTutorial } from "@/contexts/Battle/CombatTutorialContext";
import { useTouchControlsLayout } from "@/contexts/TouchControlsLayoutContext";
import { getAnchorStyle } from "@/components/Game/Controls/anchorStyle";
import { useDraggableControl } from "@/components/Game/Controls/useDraggableControl";

/** Toque curto de vibração ao apertar B/L: o dedo cobre o botão. */
const TOUCH_FEEDBACK_MS = 10;
/** Tempo aceso após o aperto, no toque ou na tecla; não é recarga. */
const UI_BUTTON_FLASH_MS = 150;

function useUiButtonFlash() {
  const [flashing, setFlashing] = useState<Record<UIButtonType, boolean>>({
    confirm: false,
    cancel: false,
    open: false,
  });
  const timersRef = useRef<
    Partial<Record<UIButtonType, ReturnType<typeof setTimeout>>>
  >({});

  const trigger = useCallback((id: UIButtonType) => {
    setFlashing((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
    if (timersRef.current[id]) clearTimeout(timersRef.current[id]);
    timersRef.current[id] = setTimeout(() => {
      setFlashing((prev) => ({ ...prev, [id]: false }));
      timersRef.current[id] = undefined;
    }, UI_BUTTON_FLASH_MS);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach((timer) => {
        if (timer) clearTimeout(timer);
      });
    };
  }, []);

  return { flashing, trigger };
}

export function GameButtons() {
  const { activeControls, closeAllMenus } = useGameControls();
  const { highlightedControl } = useCombatTutorial();
  const { openNavbar } = useNavbar();
  const { isBattleNavOpen, toggleBattleNavbar } = useBattleNavbar();
  const { player } = usePlayer();
  const { flashing, trigger } = useUiButtonFlash();
  const { layout, isEditing, setControlPosition } = useTouchControlsLayout();
  const onMove = useCallback(
    (pos: { x: number; y: number }) => setControlPosition("actions", pos),
    [setControlPosition],
  );
  const { loose } = useKeyHints();
  // O golpe do momento (contra-ataque, golpe aéreo) aparece no próprio L: num
  // botão à parte, o polegar largava o movimento para alcançá-lo.
  const { showComboAction } = useSettings();
  const combo = player.mode === "battle" ? getComboAction(player.state) : null;
  const comboSprite =
    combo && showComboAction
      ? resolveBattleSprite(player.character, combo.sprite)
      : null;
  const confirmRef = useRef<HTMLButtonElement | null>(null);
  const isSlidToConfirmRef = useRef(false);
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

  function handleCancelDown(e: React.PointerEvent<HTMLButtonElement>) {
    // Preso ao B, o dedo pode sair dele sem largar o bloqueio.
    e.currentTarget.setPointerCapture(e.pointerId);
    navigator.vibrate?.(TOUCH_FEEDBACK_MS);
    activeControls?.onCancel?.();
    trigger("cancel");
  }

  /**
   * Deslizar de B até L contra-ataca com um polegar só, ainda bloqueando.
   * Só na batalha: num menu, o mesmo gesto cancelaria e confirmaria.
   */
  function handleCancelMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (player.mode !== "battle") return;
    const rect = confirmRef.current?.getBoundingClientRect();
    if (!rect) return;
    const isOverConfirm =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom;
    if (isOverConfirm === isSlidToConfirmRef.current) return;
    isSlidToConfirmRef.current = isOverConfirm;
    if (isOverConfirm) handleConfirmDown();
    else handleConfirmUp();
  }

  function handleCancelUp() {
    if (isSlidToConfirmRef.current) {
      isSlidToConfirmRef.current = false;
      handleConfirmUp();
    }
    activeControls?.onCancelRelease?.();
  }

  return (
    <div
      className={`${styles.actionsSlot} ${isEditing ? styles.editing : ""}`}
      style={getAnchorStyle(layout.actions)}
      onPointerDown={drag.onPointerDown}
      onPointerMove={drag.onPointerMove}
      onPointerUp={drag.onPointerUp}
      onPointerCancel={drag.onPointerCancel}
    >
      {isEditing && <div className={styles.editBadge}>Mover</div>}
      <div className={`${styles.gameButtons} ${isEditing ? styles.editBlocker : ""}`}>
        <div className={styles.row}>
          <button
            className={`${styles.open} ${flashing.open ? styles.pressed : ""}`}
            onPointerDown={handleOpen}
          />
        </div>
        <div className={styles.row}>
          <button
            className={`${styles.button} ${styles.cancel} ${flashing.cancel ? styles.pressed : ""}`}
            style={
              highlightedControl === "cancel"
                ? { border: "3px solid white" }
                : undefined
            }
            onPointerDown={handleCancelDown}
            onPointerMove={handleCancelMove}
            onPointerUp={handleCancelUp}
            onPointerCancel={handleCancelUp}
          >
            {loose("B")}
          </button>

          <button
            ref={confirmRef}
            className={`${styles.button} ${styles.confirm} ${comboSprite ? styles.combo : ""} ${flashing.confirm ? styles.pressed : ""}`}
            style={
              highlightedControl === "confirm"
                ? { border: "3px solid white" }
                : undefined
            }
            onPointerDown={handleConfirmDown}
            onPointerUp={handleConfirmUp}
            onPointerLeave={handleConfirmUp}
          >
            {comboSprite ? (
              <img
                className={styles.comboSprite}
                src={comboSprite}
                alt={combo?.label ?? ""}
                draggable={false}
              />
            ) : (
              loose("L")
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
