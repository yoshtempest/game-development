import { useEffect, useRef } from "react";
import { MoveUp, MoveDown, MoveLeft, MoveRight } from "lucide-react";

import styles from "./styles.module.css";
import type { GameControlLayer } from "@/utils/types/player/controls";
import { useCombatTutorial } from "@/contexts/Battle/CombatTutorialContext";

type Props = {
  activeControls: GameControlLayer;
  pressed: Set<string>;
  onPressDir?: (dir: Direction) => void;
  onReleaseDir?: (dir: Direction) => void;
  /** Explore: toque curto só vira no lugar; segurar move. */
  onTapDir?: (dir: Direction) => void;
  tapToTurnMs?: number;
};

export function ButtonsMovement({
  activeControls,
  pressed,
  onPressDir,
  onReleaseDir,
  onTapDir,
  tapToTurnMs = 160,
}: Props) {
  const { highlightedControl } = useCombatTutorial();
  const holdRef = useRef<NodeJS.Timeout | null>(null);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heldDir = useRef<Direction | null>(null);
  const tapModeRef = useRef(false);

  useEffect(() => {
    return () => {
      if (holdRef.current) {
        clearInterval(holdRef.current);
        holdRef.current = null;
      }
      if (tapTimerRef.current) {
        clearTimeout(tapTimerRef.current);
        tapTimerRef.current = null;
      }
    };
  }, []);

  function clearTapTimer() {
    if (tapTimerRef.current) {
      clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
  }

  function startHold(dir: Direction, fn?: () => void) {
    onPressDir?.(dir);
    heldDir.current = dir;

    // Toque sutil (explore): vira no lugar agora; só move se segurar.
    if (onTapDir) {
      tapModeRef.current = true;
      onTapDir(dir);
      clearTapTimer();
      tapTimerRef.current = setTimeout(() => {
        tapTimerRef.current = null;
        tapModeRef.current = false;
        fn?.();
        holdRef.current = setInterval(() => {
          fn?.();
        }, 120);
      }, tapToTurnMs);
      return;
    }

    tapModeRef.current = false;
    fn?.();
    holdRef.current = setInterval(() => {
      fn?.();
    }, 120);
  }

  function stopHold(dir: Direction, releaseFn?: () => void) {
    clearTapTimer();
    if (holdRef.current) {
      clearInterval(holdRef.current);
      holdRef.current = null;
    }
    onReleaseDir?.(dir);
    heldDir.current = null;
    // Tap sutil: já virou no lugar, não disparar release de movimento.
    if (tapModeRef.current) {
      tapModeRef.current = false;
      return;
    }
    releaseFn?.();
  }

  function btnClass(dir: string) {
    return `${styles[dir as keyof typeof styles]} ${pressed.has(dir) ? styles.pressed : ""}`;
  }

  return (
    <div className={styles.movement}>
      <button
        className={btnClass("up")}
        style={
          highlightedControl === "up"
            ? { border: "3px solid white" }
            : undefined
        }
        onPointerDown={() => startHold("up", activeControls?.onUp)}
        onPointerUp={() => stopHold("up", activeControls?.onUpRelease)}
        onPointerLeave={() => stopHold("up", activeControls?.onUpRelease)}
      >
        <MoveUp size={22} />
      </button>

      <button
        className={btnClass("left")}
        style={
          highlightedControl === "left"
            ? { border: "3px solid white" }
            : undefined
        }
        onPointerDown={() => startHold("left", activeControls?.onLeft)}
        onPointerUp={() => stopHold("left", activeControls?.onLeftRelease)}
        onPointerLeave={() => stopHold("left", activeControls?.onLeftRelease)}
      >
        <MoveLeft size={22} />
      </button>

      <button
        className={btnClass("right")}
        style={
          highlightedControl === "right"
            ? { border: "3px solid white" }
            : undefined
        }
        onPointerDown={() => startHold("right", activeControls?.onRight)}
        onPointerUp={() => stopHold("right", activeControls?.onRightRelease)}
        onPointerLeave={() => stopHold("right", activeControls?.onRightRelease)}
      >
        <MoveRight size={22} />
      </button>

      <button
        className={btnClass("down")}
        style={
          highlightedControl === "down"
            ? { border: "3px solid white" }
            : undefined
        }
        onPointerDown={() => startHold("down", activeControls?.onDown)}
        onPointerUp={() => stopHold("down", activeControls?.onDownRelease)}
        onPointerLeave={() => stopHold("down", activeControls?.onDownRelease)}
      >
        <MoveDown size={22} />
      </button>
    </div>
  );
}
