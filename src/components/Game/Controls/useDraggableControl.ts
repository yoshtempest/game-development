import { useCallback, useRef } from "react";
import { getViewportSize, toGamePoint } from "@/utils/viewport";
import type { ControlPosition } from "@/utils/touchControlsLayout";

type Args = {
  enabled: boolean;
  onMove: (pos: ControlPosition) => void;
};

export function useDraggableControl({ enabled, onMove }: Args) {
  const draggingRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled) return;
      // Só botão principal/toque.
      if (e.pointerType === "mouse" && e.button !== 0) return;
      draggingRef.current = true;
      pointerIdRef.current = e.pointerId;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.preventDefault();
      e.stopPropagation();
    },
    [enabled],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled || !draggingRef.current) return;
      if (pointerIdRef.current !== e.pointerId) return;
      const point = toGamePoint(e.clientX, e.clientY);
      const viewport = getViewportSize();
      onMove({
        x: (point.x / viewport.width) * 100,
        y: (point.y / viewport.height) * 100,
      });
      e.preventDefault();
      e.stopPropagation();
    },
    [enabled, onMove],
  );

  const endDrag = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    draggingRef.current = false;
    pointerIdRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    e.preventDefault();
    e.stopPropagation();
  }, []);

  return { onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag };
}
