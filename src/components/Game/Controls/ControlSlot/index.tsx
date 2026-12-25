import { useCallback, type CSSProperties, type ReactNode } from "react";

import { useTouchControlsLayout } from "@/contexts/TouchControlsLayoutContext";
import type { ControlPosition, TouchControlId } from "@/utils/touchControlsLayout";
import { useDraggableControl } from "../useDraggableControl";
import styles from "./styles.module.css";

type Props = {
  id: TouchControlId;
  /** Define `--slot-width` e `--slot-height`, que prendem o controle na tela. */
  className?: string;
  children: ReactNode;
};

/** Lugar de um controle na tela: posição salva e arraste no modo de edição. */
export function ControlSlot({ id, className = "", children }: Props) {
  const { layout, settings, isEditing, setControlPosition } = useTouchControlsLayout();
  const onMove = useCallback(
    (position: ControlPosition) => setControlPosition(id, position),
    [id, setControlPosition],
  );
  const drag = useDraggableControl({ enabled: isEditing, onMove });
  const position = layout[id];
  const scale =
    id === "movement" ? settings.movementScale : settings.buttonsScale;

  return (
    <div
      className={`${styles.slot} ${className} ${isEditing ? styles.editing : ""}`}
      style={
        {
          "--anchor-x": `${position.x}%`,
          "--anchor-y": `${position.y}%`,
          "--control-scale": scale,
          opacity: settings.opacity,
        } as CSSProperties
      }
      onPointerDown={drag.onPointerDown}
      onPointerMove={drag.onPointerMove}
      onPointerUp={drag.onPointerUp}
      onPointerCancel={drag.onPointerCancel}
    >
      {isEditing && <div className={styles.editBadge}>Mover</div>}
      <div className={isEditing ? styles.editBlocker : undefined}>{children}</div>
    </div>
  );
}
