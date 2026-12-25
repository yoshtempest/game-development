import { useKeyboardMovement } from "@/hooks/player/useKeyboardMovement";
import { JoystickMovement } from "./Joystick";
import { ButtonsMovement } from "./Buttons";
import { usePlayerActions, usePlayerState } from "@/contexts/PlayerContext";
import { ControlSlot } from "@/components/Game/Controls/ControlSlot";

import styles from "./styles.module.css";

export function Movement() {
  const { pressed, mode, setMode, activeControls, press, release } =
    useKeyboardMovement();
  const { face } = usePlayerActions();
  const { player } = usePlayerState();
  const isExplore = player.mode === "explore";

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

      <ControlSlot id="movement" className={styles.movementSlot}>
        {mode === "joystick" ? (
          <JoystickMovement
            activeControls={activeControls}
            pressed={pressed}
            onPressDir={press}
            onReleaseDir={release}
            guardVertical={player.mode === "battle"}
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
      </ControlSlot>
    </>
  );
}
