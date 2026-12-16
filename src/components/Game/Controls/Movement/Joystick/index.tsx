import { useCallback, useEffect, useRef } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import type { GameControlLayer } from "@/utils/types/player/controls";
import { useCombatTutorial } from "@/contexts/Battle/CombatTutorialContext";
import {
  clampToRadius,
  getDirsFromOffset,
  getKeyboardOffset,
  type JoystickDir,
} from "./joystickMath";

type Dir = JoystickDir;

type Props = {
  activeControls: GameControlLayer;
  pressed: Set<string>;
  onPressDir?: (dir: Dir) => void;
  onReleaseDir?: (dir: Dir) => void;
};

export function JoystickMovement({
  activeControls,
  pressed,
  onPressDir,
  onReleaseDir,
}: Props) {
  const { highlightedControl } = useCombatTutorial();
  const activeDir = useRef<Set<Dir>>(new Set());
  const isDragging = useRef(false);
  const centerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  const pressedRef = useLatestRef(pressed);
  const onPressRef = useLatestRef(onPressDir);
  const onReleaseRef = useLatestRef(onReleaseDir);

  function execute(dir: Dir, isPressed: boolean) {
    if (isPressed) {
      onPressRef.current?.(dir);
      switch (dir) {
        case "up":
          activeControls?.onUp?.();
          break;
        case "down":
          activeControls?.onDown?.();
          break;
        case "left":
          activeControls?.onLeft?.();
          break;
        case "right":
          activeControls?.onRight?.();
          break;
      }
      return;
    }

    onReleaseRef.current?.(dir);
    switch (dir) {
      case "up":
        activeControls?.onUpRelease?.();
        break;
      case "down":
        activeControls?.onDownRelease?.();
        break;
      case "left":
        activeControls?.onLeftRelease?.();
        break;
      case "right":
        activeControls?.onRightRelease?.();
        break;
    }
  }

  const syncInnerToKeyboard = useCallback(() => {
    if (isDragging.current) return;
    const inner = innerRef.current;
    const el = centerRef.current;
    if (!inner || !el) return;

    const maxRadius = el.offsetWidth / 2 - inner.offsetWidth / 2;
    const offset = getKeyboardOffset(pressedRef.current, maxRadius);
    if (!offset) {
      inner.style.transform = "translate(0px, 0px)";
      return;
    }
    inner.style.transform = `translate(${offset.x}px, ${offset.y}px)`;
  }, [pressedRef]);

  useEffect(() => {
    syncInnerToKeyboard();
  }, [pressed, syncInnerToKeyboard]);

  function updateDirection(clientX: number, clientY: number) {
    const el = centerRef.current;
    const inner = innerRef.current;
    if (!el || !inner) return;

    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const maxRadius = rect.width / 2 - inner.offsetWidth / 2;
    const clamped = clampToRadius(clientX - centerX, clientY - centerY, maxRadius);

    inner.style.transform = `translate(${clamped.x}px, ${clamped.y}px)`;

    const newDir = getDirsFromOffset(clamped.x, clamped.y, 15);

    activeDir.current.forEach((dir) => {
      if (!newDir.has(dir)) execute(dir, false);
    });
    newDir.forEach((dir) => {
      if (!activeDir.current.has(dir)) execute(dir, true);
    });
    activeDir.current = new Set(newDir);
  }

  function handleStart(e: React.PointerEvent) {
    isDragging.current = true;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    updateDirection(e.clientX, e.clientY);
  }

  function handleMove(e: React.PointerEvent) {
    if (!isDragging.current) return;
    updateDirection(e.clientX, e.clientY);
  }

  function handleEnd() {
    isDragging.current = false;
    activeDir.current.forEach((dir) => execute(dir, false));
    activeDir.current.clear();
    syncInnerToKeyboard();
  }

  return (
    <div
      ref={centerRef}
      className="dpad"
      style={
        highlightedControl === "up" ||
        highlightedControl === "down" ||
        highlightedControl === "left" ||
        highlightedControl === "right"
          ? { border: "3px solid white" }
          : undefined
      }
      onPointerDown={handleStart}
      onPointerMove={handleMove}
      onPointerUp={handleEnd}
      onPointerCancel={handleEnd}
    >
      <div ref={innerRef} className="inner" />
      <div
        className={`dpadArrow dpadArrowUp ${pressed.has("up") ? "dpadArrowActive" : ""}`}
      />
      <div
        className={`dpadArrow dpadArrowDown ${pressed.has("down") ? "dpadArrowActive" : ""}`}
      />
      <div
        className={`dpadArrow dpadArrowLeft ${pressed.has("left") ? "dpadArrowActive" : ""}`}
      />
      <div
        className={`dpadArrow dpadArrowRight ${pressed.has("right") ? "dpadArrowActive" : ""}`}
      />
    </div>
  );
}
