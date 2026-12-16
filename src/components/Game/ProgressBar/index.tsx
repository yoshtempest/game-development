import { ArrowUp } from "lucide-react";
import type { CSSProperties } from "react";
import styles from "./styles.module.css";
import { clampProgressPct, useProgressBarAnimation } from "./useProgressBarAnimation";

type ProgressBarProps = {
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

export function ProgressBar({
  value,
  max,
  height = 6,
  color,
  label,
  showText = false,
  className,
  fillClassName,
  barStyle,
  animationId,
  level = 0,
}: ProgressBarProps) {
  const pct = max > 0 ? clampProgressPct((value / max) * 100) : 0;
  const { animPct, showArrow } = useProgressBarAnimation({
    animationId,
    level,
    value,
    max,
  });

  return (
    <div
      className={`${styles.bar} ${className ?? ""}`}
      style={{ height, ...barStyle }}
    >
      {label && <span className={styles.label}>{label}</span>}
      <div
        className={`${styles.fill} ${animPct !== null ? styles.animating : ""} ${fillClassName ?? ""}`}
        style={{ width: `${animPct ?? pct}%`, backgroundColor: color }}
      />
      {showText && (
        <span className={styles.text}>
          {value}/{max}
        </span>
      )}
      {showArrow && (
        <span className={styles.arrow}>
          <ArrowUp size={14} />
        </span>
      )}
    </div>
  );
}
