import type { CSSProperties } from "react";

export type ProgressBarProps = {
  value: number;
  max: number;
  height?: number | string;
  color?: string;
  label?: string;
  showText?: boolean;
  className?: string;
  fillClassName?: string;
  barStyle?: CSSProperties;
  /**
   * Identidade da barra: ao ser visualizada, anima do último valor visto
   * até o atual em 2s. Se `level` tiver subido desde a última visualização,
   * toca a sequência de level up (chega em 100%, zera, seta ↑, sobe ao atual).
   */
  animationId?: string;
  /** Nível atual associado à barra (para detectar level up entre visualizações). */
  level?: number;
};
