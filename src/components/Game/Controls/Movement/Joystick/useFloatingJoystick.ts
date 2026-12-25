import { useEffect, useRef, type RefObject } from "react";

import { useStableCallback } from "@/hooks/useStableCallback";
import { getViewportSize, toGamePoint } from "@/utils/viewport";
import { isInFloatingArea, isInteractiveTarget } from "./floatingArea";

const FLOATING_OPACITY = 0.5;

type Params = {
  enabled: boolean;
  side: "left" | "right";
  joystickRef: RefObject<HTMLDivElement | null>;
  /** Já existe um dedo no joystick? Um segundo não o rouba. */
  isBusy: () => boolean;
  onStart: () => void;
  onMove: (clientX: number, clientY: number) => void;
  onEnd: () => void;
};

/**
 * Joystick que nasce sob o polegar. Escuta a janela em vez de cobrir a tela com
 * uma área invisível, que engoliria o toque nos botões e diálogos embaixo dela.
 */
export function useFloatingJoystick({
  enabled,
  side,
  joystickRef,
  isBusy,
  onStart,
  onMove,
  onEnd,
}: Params) {
  const pointerIdRef = useRef<number | null>(null);

  const handleDown = useStableCallback((e: PointerEvent) => {
    const joystick = joystickRef.current;
    if (!enabled || !joystick || isBusy()) return;
    if (e.pointerType === "mouse") return;
    if (e.target instanceof Node && joystick.contains(e.target)) return;
    if (isInteractiveTarget(e.target)) return;

    const finger = toGamePoint(e.clientX, e.clientY);
    if (!isInFloatingArea(finger, getViewportSize(), side)) return;

    const rect = joystick.getBoundingClientRect();
    const rest = toGamePoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
    joystick.style.translate = `${finger.x - rest.x}px ${finger.y - rest.y}px`;
    // Longe da borda ele cai em cima da arena: deixa ver o que está embaixo.
    joystick.style.opacity = String(FLOATING_OPACITY);
    pointerIdRef.current = e.pointerId;
    onStart();
  });

  const handleMove = useStableCallback((e: PointerEvent) => {
    if (e.pointerId === pointerIdRef.current) onMove(e.clientX, e.clientY);
  });

  const handleUp = useStableCallback((e: PointerEvent) => {
    if (e.pointerId !== pointerIdRef.current) return;
    pointerIdRef.current = null;
    const joystick = joystickRef.current;
    if (joystick) {
      joystick.style.translate = "";
      joystick.style.opacity = "";
    }
    onEnd();
  });

  useEffect(() => {
    // Captura: um `stopPropagation` no meio da cena não pode prender a direção.
    window.addEventListener("pointerdown", handleDown, true);
    window.addEventListener("pointermove", handleMove, true);
    window.addEventListener("pointerup", handleUp, true);
    window.addEventListener("pointercancel", handleUp, true);
    return () => {
      window.removeEventListener("pointerdown", handleDown, true);
      window.removeEventListener("pointermove", handleMove, true);
      window.removeEventListener("pointerup", handleUp, true);
      window.removeEventListener("pointercancel", handleUp, true);
    };
  }, [handleDown, handleMove, handleUp]);
}
