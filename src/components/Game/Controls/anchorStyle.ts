import type { CSSProperties } from "react";
import type { ControlPosition } from "@/utils/touchControlsLayout";

/** Âncora do controle como variáveis CSS; o módulo de cada um a prende na tela. */
export function getAnchorStyle(position: ControlPosition): CSSProperties {
  return {
    "--anchor-x": `${position.x}%`,
    "--anchor-y": `${position.y}%`,
  } as CSSProperties;
}
