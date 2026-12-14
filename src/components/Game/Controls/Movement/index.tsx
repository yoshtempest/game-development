import { useCallback } from "react";
import { useKeyboardMovement } from "@/hooks/player/useKeyboardMovement";
import { JoystickMovement } from "./Joystick";
import { ButtonsMovement } from "./Buttons";
import { usePlayerActions, usePlayerState } from "@/contexts/PlayerContext";
import { useTouchControlsLayout } from "@/contexts/TouchControlsLayoutContext";
import { useDraggableControl } from "@/components/Game/Controls/useDraggableControl";

import styles from "./styles.module.css";

export function Movement() {
  const { pressed, mode, setMode, activeControls, press, release } =
    useKeyboardMovement();
  const { face } = usePlayerActions();
  const { player } = usePlayerState();
  const isExplore = player.mode === "explore";
  const { layout, isEditing, setControlPosition } = useTouchControlsLayout();

  const onMove = useCallback(
    (pos: { x: number; y: number }) => setControlPosition("movement", pos),
    [setControlPosition],
  );
  const drag = useDraggableControl({ enabled: isEditing, onMove });

  return (
    <>
      <button
        className={styles.toggle}
        onClick={() =>
          setMode((prev) => (prev === "joystick" ? "buttons" : "joystick"))
        }
      >
        {mode === "joystick" ? "◉" : "✚"}
      </button>

      <div
        className={`${styles.movementSlot} ${isEditing ? styles.editing : ""}`}
        style={{ left: `${layout.movement.x}%`, top: `${layout.movement.y}%` }}
        onPointerDown={drag.onPointerDown}
        onPointerMove={drag.onPointerMove}
        onPointerUp={drag.onPointerUp}
        onPointerCancel={drag.onPointerCancel}
      >
        {isEditing && <div className={styles.editBadge}>Mover</div>}
        <div className={isEditing ? styles.editBlocker : undefined}>
          {mode === "joystick" ? (
            <JoystickMovement
              activeControls={activeControls}
              pressed={pressed}
              onPressDir={press}
              onReleaseDir={release}
            />
          ) : (
            <ButtonsMovement
              activeControls={activeControls}
              pressed={pressed}
              onPressDir={press}
              onReleaseDir={release}
              onTapDir={isExplore ? face : undefined}
            />
          )}
        </div>
      </div>
    </>
  );
}
