import { useCallback, useEffect, useRef } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useStableCallback } from "@/hooks/useStableCallback";
import type { GameControlLayer } from "@/utils/types/player/controls";
import { useCombatTutorial } from "@/contexts/Battle/CombatTutorialContext";
import {
  JOYSTICK_DEADZONE_RATIO,
  clampToRadius,
  getDirsFromOffset,
  getKeyboardOffset,
  type JoystickDir,
} from "./joystickMath";
import { toGamePoint } from "@/utils/viewport";
import { useFloatingJoystick } from "./useFloatingJoystick";
import { DpadArrows } from "./DpadArrows";

type Dir = JoystickDir;

type Props = {
  activeControls: GameControlLayer;
  pressed: Set<string>;
  onPressDir?: (dir: Dir) => void;
  onReleaseDir?: (dir: Dir) => void;
  /** Batalha: exige mais inclinação para pular e agachar do que para andar. */
  guardVertical?: boolean;
  /** Lado em que o joystick flutua, ou `null` para ele ficar fixo. */
  floatingSide?: "left" | "right" | null;
};

export function JoystickMovement({
  activeControls,
  pressed,
  onPressDir,
  onReleaseDir,
  guardVertical = false,
  floatingSide = null,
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
    const center = toGamePoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
    const finger = toGamePoint(clientX, clientY);
    const maxRadius = rect.width / 2 - inner.offsetWidth / 2;
    const clamped = clampToRadius(
      finger.x - center.x,
      finger.y - center.y,
      maxRadius,
    );

    inner.style.transform = `translate(${clamped.x}px, ${clamped.y}px)`;

    const newDir = getDirsFromOffset(clamped.x, clamped.y, {
      deadzone: maxRadius * JOYSTICK_DEADZONE_RATIO,
      active: activeDir.current,
      verticalGuardRadius: guardVertical ? maxRadius : undefined,
    });

    activeDir.current.forEach((dir) => {
      if (!newDir.has(dir)) execute(dir, false);
    });
    newDir.forEach((dir) => {
      if (!activeDir.current.has(dir)) execute(dir, true);
    });
    activeDir.current = new Set(newDir);
  }

  const pointerIdRef = useRef<number | null>(null);

  function handleStart(e: React.PointerEvent) {
    if (isDragging.current) return;
    isDragging.current = true;
    pointerIdRef.current = e.pointerId;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    updateDirection(e.clientX, e.clientY);
  }

  function handleMove(e: React.PointerEvent) {
    if (e.pointerId !== pointerIdRef.current) return;
    updateDirection(e.clientX, e.clientY);
  }

  function handleEnd(e: React.PointerEvent) {
    if (e.pointerId !== pointerIdRef.current) return;
    pointerIdRef.current = null;
    stopDrag();
  }

  function stopDrag() {
    isDragging.current = false;
    activeDir.current.forEach((dir) => execute(dir, false));
    activeDir.current.clear();
    syncInnerToKeyboard();
  }

  useFloatingJoystick({
    enabled: floatingSide !== null,
    side: floatingSide ?? "left",
    joystickRef: centerRef,
    isBusy: () => isDragging.current,
    onStart: () => {
      isDragging.current = true;
    },
    onMove: updateDirection,
    onEnd: stopDrag,
  });

  // Trocar para as setas com o dedo no joystick não pode prender a direção.
  const releaseAll = useStableCallback(stopDrag);
  useEffect(() => () => releaseAll(), [releaseAll]);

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
      <DpadArrows pressed={pressed} />
    </div>
  );
}
